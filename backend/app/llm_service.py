"""
LLM Service - AI Integration Module

Supports multiple AI providers:
- cloud.ru Foundation Models (default, OpenAI-compatible API with GigaChat)
- Sber GigaChat (direct OAuth API)
- OpenAI (GPT-4, GPT-3.5) - optional
- Anthropic (Claude 3) - optional
- Cohere (Command) - optional
- Mock (deterministic local fallback, works without API keys)

Features:
- Async API calls
- Retry logic with exponential backoff
- Response caching
- Token usage tracking
- Error handling and logging
"""

import ast
import asyncio
import base64
import hashlib
import json
import logging
import re
import time
import uuid
from functools import lru_cache
from typing import Any, Dict, List, Optional

import httpx

try:
    from openai import AsyncOpenAI, RateLimitError

    OPENAI_AVAILABLE = True
except ImportError:  # openai is optional
    AsyncOpenAI = None  # type: ignore[assignment]

    class RateLimitError(Exception):
        """Placeholder used when the openai package is not installed."""

    OPENAI_AVAILABLE = False
    logging.warning("OpenAI SDK not installed. Install with: pip install openai")
from tenacity import (
    retry,
    retry_if_exception_type,
    stop_after_attempt,
    wait_exponential,
)

from app.database import settings

# Optional imports (graceful degradation)
try:
    import anthropic
    ANTHROPIC_AVAILABLE = True
except ImportError:
    ANTHROPIC_AVAILABLE = False
    logging.warning("Anthropic not installed. Install with: pip install anthropic")

try:
    import cohere
    COHERE_AVAILABLE = True
except ImportError:
    COHERE_AVAILABLE = False
    logging.warning("Cohere not installed. Install with: pip install cohere")

logger = logging.getLogger(__name__)


# ==================== Token Cost Calculator ====================

class TokenTracker:
    """Track token usage and costs across API calls."""
    
    # Pricing per 1K tokens (as of 2024)
    PRICING = {
        "gpt-4-turbo-preview": {"input": 0.01, "output": 0.03},
        "gpt-4": {"input": 0.03, "output": 0.06},
        "gpt-3.5-turbo": {"input": 0.0005, "output": 0.0015},
        "claude-3-opus-20240229": {"input": 0.015, "output": 0.075},
        "claude-3-sonnet-20240229": {"input": 0.003, "output": 0.015},
        "command": {"input": 0.001, "output": 0.002},
    }
    
    def __init__(self):
        self.total_tokens = 0
        self.total_cost = 0.0
        self.calls_count = 0
    
    def track(self, input_tokens: int, output_tokens: int, model: str) -> float:
        """Track token usage and calculate cost."""
        total = input_tokens + output_tokens
        self.total_tokens += total
        self.calls_count += 1
        
        # Calculate cost
        pricing = self.PRICING.get(model, {"input": 0.001, "output": 0.002})
        cost = (
            (input_tokens / 1000) * pricing["input"] +
            (output_tokens / 1000) * pricing["output"]
        )
        self.total_cost += cost
        
        logger.info(
            f"API call: {model} | Tokens: {total} | Cost: ${cost:.4f} | "
            f"Total: ${self.total_cost:.4f}"
        )
        
        return cost
    
    def get_stats(self) -> Dict[str, Any]:
        """Get usage statistics."""
        return {
            "total_tokens": self.total_tokens,
            "total_cost": round(self.total_cost, 4),
            "calls_count": self.calls_count,
            "avg_tokens_per_call": (
                self.total_tokens // self.calls_count if self.calls_count > 0 else 0
            ),
        }


# ==================== LLM Service ====================

class LLMService:
    """Service for interacting with various LLM providers."""
    
    def __init__(self):
        """Initialize LLM clients and tracker."""
        self.openai_client = None
        self.anthropic_client = None
        self.cohere_client = None
        self.cloudru_client_ready = bool(settings.CLOUDRU_API_KEY)
        self.gigachat_client_ready = bool(
            settings.GIGACHAT_CLIENT_ID and settings.GIGACHAT_CLIENT_SECRET
        )
        self._gigachat_token: Optional[str] = None
        self._gigachat_token_expires_at: float = 0.0
        self.token_tracker = TokenTracker()
        
        # Initialize OpenAI
        if OPENAI_AVAILABLE and settings.OPENAI_API_KEY:
            try:
                self.openai_client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
                logger.info("✅ OpenAI client initialized")
            except Exception as e:
                logger.error(f"❌ Failed to initialize OpenAI: {e}")
        
        # Initialize Anthropic
        if ANTHROPIC_AVAILABLE and settings.ANTHROPIC_API_KEY:
            try:
                self.anthropic_client = anthropic.AsyncAnthropic(
                    api_key=settings.ANTHROPIC_API_KEY
                )
                logger.info("✅ Anthropic client initialized")
            except Exception as e:
                logger.error(f"❌ Failed to initialize Anthropic: {e}")
        
        # Initialize Cohere
        if COHERE_AVAILABLE and settings.COHERE_API_KEY:
            try:
                self.cohere_client = cohere.AsyncClientV2(
                    api_key=settings.COHERE_API_KEY
                )
                logger.info("✅ Cohere client initialized")
            except Exception as e:
                logger.error(f"❌ Failed to initialize Cohere: {e}")
    
    
    # ==================== OpenAI ====================
    
    @retry(
        retry=retry_if_exception_type(RateLimitError),
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=4, max=60),
    )
    async def generate_ideas_openai(
        self,
        prompt: str,
        context: Dict[str, Any],
        num_ideas: int = 5,
        model: str = "gpt-4-turbo-preview",
    ) -> Dict[str, Any]:
        """
        Generate ideas using OpenAI GPT models.
        
        Args:
            prompt: Main prompt for idea generation
            context: Additional context (problem, audience, constraints)
            num_ideas: Number of ideas to generate
            model: OpenAI model to use
            
        Returns:
            Dictionary with generated ideas and metadata
        """
        if not self.openai_client:
            raise ValueError("OpenAI client not initialized. Check API key.")
        
        try:
            # Build prompts
            system_prompt = self._build_system_prompt(context)
            user_prompt = self._build_user_prompt(prompt, num_ideas)
            
            # Call OpenAI API
            response = await self.openai_client.chat.completions.create(
                model=model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                temperature=0.8,
                max_tokens=4000,
                response_format={"type": "json_object"},
            )
            
            # Extract and parse response
            content = response.choices[0].message.content
            ideas = self._parse_ideas_response(content)
            
            # Track tokens
            usage = response.usage
            cost = self.token_tracker.track(
                usage.prompt_tokens,
                usage.completion_tokens,
                model
            )
            
            return {
                "ideas": ideas,
                "tokens_used": usage.total_tokens,
                "cost": cost,
                "model": model,
                "provider": "openai",
            }
            
        except RateLimitError:
            logger.warning(f"Rate limit hit for {model}, retrying...")
            raise
        except Exception as e:
            logger.error(f"OpenAI generation error: {e}")
            raise
    
    
    # ==================== Anthropic ====================
    
    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=4, max=60),
    )
    async def generate_ideas_anthropic(
        self,
        prompt: str,
        context: Dict[str, Any],
        num_ideas: int = 5,
        model: str = "claude-3-opus-20240229",
    ) -> Dict[str, Any]:
        """Generate ideas using Anthropic Claude models."""
        if not self.anthropic_client:
            raise ValueError("Anthropic client not initialized. Check API key.")
        
        try:
            system_prompt = self._build_system_prompt(context)
            user_prompt = self._build_user_prompt(prompt, num_ideas)
            
            response = await self.anthropic_client.messages.create(
                model=model,
                max_tokens=4000,
                system=system_prompt,
                messages=[{"role": "user", "content": user_prompt}],
            )
            
            content = response.content[0].text
            ideas = self._parse_ideas_response(content)
            
            # Track tokens
            cost = self.token_tracker.track(
                response.usage.input_tokens,
                response.usage.output_tokens,
                model
            )
            
            return {
                "ideas": ideas,
                "tokens_used": response.usage.input_tokens + response.usage.output_tokens,
                "cost": cost,
                "model": model,
                "provider": "anthropic",
            }
            
        except Exception as e:
            logger.error(f"Anthropic generation error: {e}")
            raise
    
    
    # ==================== Cohere ====================
    
    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=4, max=60),
    )
    async def generate_ideas_cohere(
        self,
        prompt: str,
        context: Dict[str, Any],
        num_ideas: int = 5,
        model: str = "command-r-plus",
    ) -> Dict[str, Any]:
        """Generate ideas using Cohere models."""
        if not self.cohere_client:
            raise ValueError("Cohere client not initialized. Check API key.")
        
        try:
            system_prompt = self._build_system_prompt(context)
            user_prompt = self._build_user_prompt(prompt, num_ideas)
            
            full_message = f"{system_prompt}\n\n{user_prompt}"
            
            response = await self.cohere_client.chat(
                model=model,
                message=full_message,
                max_tokens=3000,
                temperature=0.8,
            )
            
            content = response.message.content[0].text
            ideas = self._parse_ideas_response(content)
            
            # Track tokens (Cohere provides token usage)
            usage = response.usage
            cost = self.token_tracker.track(
                usage.tokens.input_tokens,
                usage.tokens.output_tokens,
                model
            )
            
            return {
                "ideas": ideas,
                "tokens_used": usage.tokens.input_tokens + usage.tokens.output_tokens,
                "cost": cost,
                "model": model,
                "provider": "cohere",
            }
            
        except Exception as e:
            logger.error(f"Cohere generation error: {e}")
            raise
    
    
    # ==================== cloud.ru Foundation Models ====================

    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=4, max=60),
    )
    async def generate_ideas_cloudru(
        self,
        prompt: str,
        context: Dict[str, Any],
        num_ideas: int = 5,
        model: Optional[str] = None,
    ) -> Dict[str, Any]:
        """
        Generate ideas through cloud.ru Foundation Models.

        The service exposes an OpenAI-compatible `/chat/completions` endpoint,
        so a single bearer token is enough - no OAuth flow is required.
        """
        if not settings.CLOUDRU_API_KEY:
            raise ValueError(
                "cloud.ru is not configured. Set CLOUDRU_API_KEY in .env"
            )

        model = model or settings.CLOUDRU_MODEL
        system_prompt = self._build_system_prompt(context)
        user_prompt = self._build_user_prompt(prompt, num_ideas)

        headers = {
            "Authorization": f"Bearer {settings.CLOUDRU_API_KEY}",
            "Content-Type": "application/json",
            "Accept": "application/json",
        }
        body: Dict[str, Any] = {
            "model": model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            "temperature": settings.CLOUDRU_TEMPERATURE,
            "max_tokens": settings.CLOUDRU_MAX_TOKENS,
            "top_p": 0.95,
        }
        if settings.CLOUDRU_PROVIDER_SORT:
            body["provider"] = {"sort": settings.CLOUDRU_PROVIDER_SORT}

        url = f"{settings.CLOUDRU_BASE_URL.rstrip('/')}/chat/completions"

        try:
            async with httpx.AsyncClient(
                verify=settings.CLOUDRU_VERIFY_SSL,
                trust_env=settings.CLOUDRU_TRUST_ENV,
                timeout=settings.CLOUDRU_TIMEOUT,
            ) as client:
                response = await client.post(url, headers=headers, json=body)
                response.raise_for_status()
                payload = response.json()

            content = payload["choices"][0]["message"]["content"]
            ideas = self._parse_ideas_response(content)

            usage = payload.get("usage", {}) or {}
            prompt_tokens = int(usage.get("prompt_tokens", 0) or 0)
            completion_tokens = int(usage.get("completion_tokens", 0) or 0)
            total_tokens = int(
                usage.get("total_tokens", prompt_tokens + completion_tokens) or 0
            )

            return {
                "ideas": ideas,
                "tokens_used": total_tokens,
                "cost": 0.0,  # billed in RUB by cloud.ru, not USD
                "model": model,
                "provider": "cloudru",
            }
        except Exception as e:
            logger.error(f"cloud.ru generation error: {e}")
            raise

    # ==================== Sber GigaChat ====================
    
    async def _get_gigachat_token(self) -> str:
        """Get (and cache) an OAuth access token for GigaChat."""
        if (
            self._gigachat_token
            and time.time() < self._gigachat_token_expires_at - 60
        ):
            return self._gigachat_token
        
        if not (settings.GIGACHAT_CLIENT_ID and settings.GIGACHAT_CLIENT_SECRET):
            raise ValueError(
                "GigaChat is not configured. Set GIGACHAT_CLIENT_ID and "
                "GIGACHAT_CLIENT_SECRET in .env"
            )
        
        credentials = (
            f"{settings.GIGACHAT_CLIENT_ID}:{settings.GIGACHAT_CLIENT_SECRET}"
        )
        auth_key = base64.b64encode(credentials.encode("utf-8")).decode("utf-8")
        
        headers = {
            "Authorization": f"Basic {auth_key}",
            "RqUID": str(uuid.uuid4()),
            "Content-Type": "application/x-www-form-urlencoded",
            "Accept": "application/json",
        }
        data = {"scope": settings.GIGACHAT_SCOPE}
        
        async with httpx.AsyncClient(
            verify=settings.GIGACHAT_VERIFY_SSL, timeout=30.0
        ) as client:
            response = await client.post(
                "https://ngw.devices.sberbank.ru:9443/api/v2/oauth",
                headers=headers,
                data=data,
            )
            response.raise_for_status()
            payload = response.json()
        
        self._gigachat_token = payload["access_token"]
        # expires_at is a Unix timestamp in milliseconds
        expires_at_ms = payload.get("expires_at")
        if expires_at_ms:
            self._gigachat_token_expires_at = float(expires_at_ms) / 1000.0
        else:
            self._gigachat_token_expires_at = time.time() + 25 * 60
        
        logger.info("✅ GigaChat access token received")
        return self._gigachat_token
    
    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=4, max=60),
    )
    async def generate_ideas_gigachat(
        self,
        prompt: str,
        context: Dict[str, Any],
        num_ideas: int = 5,
        model: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Generate ideas using Sber GigaChat."""
        token = await self._get_gigachat_token()
        model = model or settings.GIGACHAT_MODEL
        
        system_prompt = self._build_system_prompt(context)
        user_prompt = self._build_user_prompt(prompt, num_ideas)
        
        headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
            "Accept": "application/json",
        }
        body = {
            "model": model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            "temperature": 0.8,
            "max_tokens": 4000,
        }
        
        try:
            async with httpx.AsyncClient(
                verify=settings.GIGACHAT_VERIFY_SSL, timeout=120.0
            ) as client:
                response = await client.post(
                    "https://gigachat.devices.sberbank.ru/api/v1/chat/completions",
                    headers=headers,
                    json=body,
                )
                response.raise_for_status()
                payload = response.json()
            
            content = payload["choices"][0]["message"]["content"]
            ideas = self._parse_ideas_response(content)
            
            usage = payload.get("usage", {}) or {}
            prompt_tokens = int(usage.get("prompt_tokens", 0) or 0)
            completion_tokens = int(usage.get("completion_tokens", 0) or 0)
            total_tokens = int(
                usage.get("total_tokens", prompt_tokens + completion_tokens) or 0
            )
            
            return {
                "ideas": ideas,
                "tokens_used": total_tokens,
                "cost": 0.0,  # billed in Sber units, not USD
                "model": model,
                "provider": "gigachat",
            }
        except Exception as e:
            logger.error(f"GigaChat generation error: {e}")
            raise
    
    # ==================== Mock (no API key required) ====================
    
    def generate_ideas_mock(
        self,
        prompt: str,
        context: Dict[str, Any],
        num_ideas: int = 5,
    ) -> Dict[str, Any]:
        """
        Deterministic offline generator.
        
        Keeps the product usable in demos and tests without any API keys.
        """
        context = context or {}
        audience = context.get("target_audience") or "пользователей"
        category = context.get("category") or "innovation"
        if category not in ("innovation", "improvement", "feature", "product"):
            category = "innovation"
        
        base = (prompt or "новая идея").strip().rstrip(".")
        templates = [
            "Платформа «{base}» для {audience}",
            "Сервис быстрого прототипирования: {base}",
            "Модуль аналитики для «{base}»",
            "Коллаборативный помощник по теме «{base}»",
            "Автоматизация процесса: {base}",
        ]
        
        ideas = []
        for index in range(max(1, min(num_ideas, 10))):
            template = templates[index % len(templates)]
            ideas.append(
                {
                    "title": template.format(base=base[:80], audience=audience),
                    "description": (
                        f"Идея по запросу «{base}». Решение ориентировано на "
                        f"{audience} и может быть реализовано итеративно: MVP, "
                        "пилот, масштабирование."
                    ),
                    "category": category,
                    "advantages": [
                        "Быстрый запуск MVP",
                        "Низкий порог входа для пользователей",
                        "Прозрачные метрики эффективности",
                    ],
                    "risks": [
                        "Нужна валидация спроса",
                        "Зависимость от качества исходных данных",
                    ],
                    "implementation_steps": [
                        "Собрать требования и метрики успеха",
                        "Собрать MVP и провести пилот",
                        "Проанализировать результаты и масштабировать",
                    ],
                }
            )
        
        return {
            "ideas": ideas,
            "tokens_used": 0,
            "cost": 0.0,
            "model": "mock",
            "provider": "mock",
        }
    
    # ==================== Helper Methods ====================
    
    def _build_system_prompt(self, context: Dict[str, Any]) -> str:
        """Build system prompt with context."""
        prompt = """You are an expert innovation consultant specializing in idea generation.
Your task is to generate creative, practical, and well-analyzed ideas.

IMPORTANT: Respond ONLY with valid JSON. No additional text before or after the JSON.
JSON rules:
- Use double quotes for all keys and string values.
- Do not add trailing commas.
- Escape line breaks inside strings as \\n.
- Do not wrap the JSON in markdown code fences."""
        
        if context.get("problem"):
            prompt += f"\n\nProblem Context: {context['problem']}"
        
        if context.get("target_audience"):
            prompt += f"\nTarget Audience: {context['target_audience']}"
        
        if context.get("constraints"):
            prompt += f"\nConstraints: {context['constraints']}"
        
        if context.get("goals"):
            goals = ", ".join(context["goals"]) if isinstance(context["goals"], list) else context["goals"]
            prompt += f"\nGoals: {goals}"
        
        return prompt
    
    
    def _build_user_prompt(self, prompt: str, num_ideas: int) -> str:
        """Build user prompt for idea generation."""
        return f"""Generate {num_ideas} innovative ideas for the following:

{prompt}

Return a JSON object with this exact structure:
{{
  "ideas": [
    {{
      "title": "Concise, descriptive title",
      "description": "Detailed 4-6 sentence description: the problem, the proposed solution, how it works and who benefits",
      "category": "innovation|improvement|feature|product",
      "advantages": ["advantage 1", "advantage 2", "advantage 3"],
      "risks": ["risk 1", "risk 2"],
      "implementation_steps": ["step 1", "step 2", "step 3"]
    }}
  ]
}}

Ensure valid JSON syntax. No markdown formatting."""
    
    
    def _clean_response_text(self, content: str) -> str:
        """Remove markdown code fences and surrounding whitespace."""
        text = (content or "").strip()
        if text.startswith("```"):
            text = re.sub(r"^```[a-zA-Z0-9_-]*\s*", "", text)
            text = re.sub(r"\s*```$", "", text)
        return text.strip()

    def _extract_json_block(self, text: str) -> Optional[str]:
        """Return the first balanced JSON object/array found in the text."""
        start = None
        stack: List[str] = []
        in_string = False
        escaped = False

        for index, char in enumerate(text):
            if start is None:
                if char in "{[":
                    start = index
                    stack = [char]
                continue

            if in_string:
                if escaped:
                    escaped = False
                elif char == "\\":
                    escaped = True
                elif char == '"':
                    in_string = False
                continue

            if char == '"':
                in_string = True
            elif char in "{[":
                stack.append(char)
            elif char in "}]":
                if stack:
                    stack.pop()
                    if not stack:
                        return text[start:index + 1]

        return None

    def _repair_json_text(self, text: str) -> str:
        """Fix the most common model mistakes: trailing commas."""
        return re.sub(r",\s*([}\]])", r"\1", text)

    def _try_parse_json(self, text: str) -> Optional[Any]:
        """Parse JSON, tolerating trailing commas and Python-style literals."""
        for candidate in (text, self._repair_json_text(text)):
            try:
                return json.loads(candidate, strict=False)
            except json.JSONDecodeError:
                pass

            try:
                value = ast.literal_eval(candidate)
                if isinstance(value, (dict, list)):
                    return value
            except (ValueError, SyntaxError):
                pass

        return None

    def _unescape_json_string(self, value: str) -> str:
        """Decode escaped characters inside a string captured by regex."""
        try:
            return json.loads(f'"{value}"')
        except (json.JSONDecodeError, TypeError):
            return value.replace('\\"', '"').replace("\\n", "\n")

    def _salvage_ideas(self, content: str) -> List[Dict[str, Any]]:
        """Extract title/description pairs even if the JSON is broken."""
        titles = re.findall(
            r'"title"\s*:\s*"((?:\\.|[^"\\])*)"', content, flags=re.DOTALL
        )
        descriptions = re.findall(
            r'"description"\s*:\s*"((?:\\.|[^"\\])*)"', content, flags=re.DOTALL
        )
        if not titles:
            return []

        ideas = []
        for index, title in enumerate(titles[:10]):
            description = descriptions[index] if index < len(descriptions) else ""
            ideas.append(
                {
                    "title": self._unescape_json_string(title).strip()
                    or "Generated Idea",
                    "description": self._unescape_json_string(description).strip(),
                    "category": "innovation",
                    "advantages": [],
                    "risks": [],
                    "implementation_steps": [],
                }
            )
        return ideas

    def _parse_ideas_response(self, content: str) -> List[Dict[str, Any]]:
        """Parse AI response into structured ideas."""
        text = self._clean_response_text(content)

        candidates = [text]
        json_block = self._extract_json_block(text)
        if json_block and json_block != text:
            candidates.append(json_block)

        data = None
        for candidate in candidates:
            data = self._try_parse_json(candidate)
            if data is not None:
                break

        if data is None:
            logger.warning("Failed to parse JSON response, trying salvage")
            salvaged = self._salvage_ideas(text)
            if salvaged:
                return salvaged
            return self._fallback_parse(text)

        # Extract ideas
        if isinstance(data, dict) and "ideas" in data:
            ideas = data["ideas"]
        elif isinstance(data, list):
            ideas = data
        else:
            ideas = [data]

        if isinstance(ideas, dict):
            ideas = [ideas]

        # Validate and clean ideas
        validated_ideas = []
        for idea in ideas:
            if isinstance(idea, dict) and self._validate_idea(idea):
                validated_ideas.append(self._clean_idea(idea))

        if not validated_ideas:
            logger.warning("AI response contained no valid ideas, trying salvage")
            salvaged = self._salvage_ideas(text)
            if salvaged:
                return salvaged

        return validated_ideas
    
    
    def _validate_idea(self, idea: Dict[str, Any]) -> bool:
        """Validate idea structure."""
        required_fields = ["title", "description"]
        return all(field in idea and idea[field] for field in required_fields)
    
    
    def _clean_idea(self, idea: Dict[str, Any]) -> Dict[str, Any]:
        """Clean and normalize idea data."""
        return {
            "title": idea.get("title", "Untitled Idea"),
            "description": idea.get("description", ""),
            "category": idea.get("category", "innovation"),
            "advantages": idea.get("advantages", [])[:5],  # Limit to 5
            "risks": idea.get("risks", [])[:3],  # Limit to 3
            "implementation_steps": idea.get("implementation_steps", [])[:5],
        }
    
    
    def _fallback_parse(self, content: str) -> List[Dict[str, Any]]:
        """Fallback parsing if JSON fails."""
        ideas = []
        
        # Try to extract structured sections
        sections = content.split("\n\n")
        
        for section in sections[:5]:  # Max 5 ideas
            if section.strip():
                # Basic extraction
                lines = section.strip().split("\n")
                title = lines[0].strip("# ").strip("**").strip()
                
                ideas.append({
                    "title": title or "Generated Idea",
                    "description": section.strip()[:300],
                    "category": "innovation",
                    "advantages": [],
                    "risks": [],
                    "implementation_steps": [],
                })
        
        return ideas if ideas else [{
            "title": "Generated Idea",
            "description": content[:300],
            "category": "innovation",
            "advantages": [],
            "risks": [],
            "implementation_steps": [],
        }]
    
    
    def get_token_stats(self) -> Dict[str, Any]:
        """Get token usage statistics."""
        return self.token_tracker.get_stats()


# ==================== Global Instance ====================

llm_service = LLMService()


# ==================== Convenience Function ====================

async def generate_ideas(
    prompt: str,
    context: Dict[str, Any] = None,
    num_ideas: int = 5,
    provider: Optional[str] = None,
    model: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Convenience function to generate ideas.

    Args:
        prompt: Idea generation prompt
        context: Context dictionary (optional)
        num_ideas: Number of ideas to generate
        provider: AI provider (cloudru, gigachat, openai, anthropic, cohere,
            mock). Defaults to settings.AI_PROVIDER.
        model: Specific model (optional)

    Returns:
        Generated ideas and metadata.
    """
    context = context or {}
    provider = (provider or settings.AI_PROVIDER or "cloudru").lower()

    if provider == "cloudru":
        if not settings.CLOUDRU_API_KEY:
            logger.warning(
                "cloud.ru API key is not set - falling back to mock provider"
            )
            return llm_service.generate_ideas_mock(prompt, context, num_ideas)
        try:
            return await llm_service.generate_ideas_cloudru(
                prompt, context, num_ideas, model
            )
        except Exception as e:
            if not settings.AI_FALLBACK_TO_MOCK:
                raise
            logger.warning(f"cloud.ru failed ({e}) - falling back to mock provider")
            return llm_service.generate_ideas_mock(prompt, context, num_ideas)

    if provider == "gigachat":
        if not (settings.GIGACHAT_CLIENT_ID and settings.GIGACHAT_CLIENT_SECRET):
            logger.warning(
                "GigaChat credentials are not set - falling back to mock provider"
            )
            return llm_service.generate_ideas_mock(prompt, context, num_ideas)
        try:
            return await llm_service.generate_ideas_gigachat(
                prompt, context, num_ideas, model
            )
        except Exception as e:
            if not settings.AI_FALLBACK_TO_MOCK:
                raise
            logger.warning(f"GigaChat failed ({e}) - falling back to mock provider")
            return llm_service.generate_ideas_mock(prompt, context, num_ideas)

    elif provider == "openai":
        model = model or "gpt-4-turbo-preview"
        return await llm_service.generate_ideas_openai(
            prompt, context, num_ideas, model
        )

    elif provider == "anthropic":
        model = model or "claude-3-opus-20240229"
        return await llm_service.generate_ideas_anthropic(
            prompt, context, num_ideas, model
        )

    elif provider == "cohere":
        model = model or "command-r-plus"
        return await llm_service.generate_ideas_cohere(
            prompt, context, num_ideas, model
        )

    elif provider == "mock":
        return llm_service.generate_ideas_mock(prompt, context, num_ideas)

    else:
        raise ValueError(
            f"Unsupported provider: {provider}. "
            "Use: cloudru, gigachat, openai, anthropic, cohere or mock"
        )
