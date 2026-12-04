"""
Authentication Module

Provides JWT-based authentication, password hashing, and user authorization.

Main features:
- Password hashing and verification (bcrypt)
- JWT token creation and validation
- User authentication dependencies
- Role-based access control
"""

import logging
from datetime import datetime, timedelta
from typing import Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from passlib.context import CryptContext
from sqlalchemy.orm import Session

from app.database import get_db, settings
from app.models import User

# Logging setup
logger = logging.getLogger(__name__)

# Configuration
SECRET_KEY = settings.SECRET_KEY
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days
REFRESH_TOKEN_EXPIRE_DAYS = 30  # 30 days

# Password hashing context
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# OAuth2 scheme for token authentication
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/login")


# ==================== Password Management ====================

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verify a plain password against a hashed password.
    
    Args:
        plain_password: Plain text password
        hashed_password: Hashed password from database
    
    Returns:
        True if password matches, False otherwise
    """
    try:
        return pwd_context.verify(plain_password, hashed_password)
    except ValueError:
        # bcrypt: 72-byte limit (legacy hashes / long unicode passwords)
        truncated = plain_password.encode("utf-8")[:72].decode("utf-8", "ignore")
        return pwd_context.verify(truncated, hashed_password)


def get_password_hash(password: str) -> str:
    """
    Hash a password using bcrypt.
    
    Args:
        password: Plain text password
    
    Returns:
        Hashed password
    """
    # bcrypt only uses the first 72 bytes; truncate explicitly to avoid
    # "password cannot be longer than 72 bytes" errors on newer bcrypt.
    return pwd_context.hash(password.encode("utf-8")[:72].decode("utf-8", "ignore"))


# ==================== Token Management ====================

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """
    Create a JWT access token.
    
    Args:
        data: Data to encode in the token (should include 'sub' with user email)
        expires_delta: Optional custom expiration time
    
    Returns:
        Encoded JWT token
    """
    to_encode = data.copy()
    
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({
        "exp": expire,
        "type": "access"
    })
    
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    logger.info(f"Access token created for user: {data.get('sub')}")
    
    return encoded_jwt


def create_refresh_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """
    Create a JWT refresh token.
    
    Args:
        data: Data to encode in the token (should include 'sub' with user email)
        expires_delta: Optional custom expiration time
    
    Returns:
        Encoded JWT refresh token
    """
    to_encode = data.copy()
    expire = datetime.utcnow() + (
        expires_delta if expires_delta else timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    )
    
    to_encode.update({
        "exp": expire,
        "type": "refresh"
    })
    
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    logger.info(f"Refresh token created for user: {data.get('sub')}")
    
    return encoded_jwt


def decode_token(token: str, token_type: str = "access") -> dict:
    """
    Decode and validate a JWT token.
    
    Args:
        token: JWT token to decode
        token_type: Expected token type ('access' or 'refresh')
    
    Returns:
        Decoded token payload
    
    Raises:
        HTTPException: If token is invalid or expired
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        
        # Validate token type
        if payload.get("type") != token_type:
            logger.warning(f"Invalid token type: expected {token_type}, got {payload.get('type')}")
            raise credentials_exception
        
        # Validate subject (email)
        email: str = payload.get("sub")
        if email is None:
            logger.warning("Token missing 'sub' claim")
            raise credentials_exception
        
        return payload
        
    except JWTError as e:
        logger.warning(f"JWT validation failed: {e}")
        raise credentials_exception


def verify_token(token: str, token_type: Optional[str] = None) -> dict:
    """
    Decode a JWT token and optionally enforce its type.

    Unlike decode_token(), this helper accepts both access and refresh tokens
    when token_type is omitted. It is used by the /auth/refresh endpoint.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except JWTError as e:
        logger.warning(f"JWT validation failed: {e}")
        raise credentials_exception

    if token_type is not None and payload.get("type") != token_type:
        logger.warning(
            f"Invalid token type: expected {token_type}, got {payload.get('type')}"
        )
        raise credentials_exception

    if not payload.get("sub"):
        logger.warning("Token missing 'sub' claim")
        raise credentials_exception

    return payload


def authenticate_user(db: Session, email: str, password: str):
    """
    Authenticate a user by email and password.

    Returns the User instance on success, None otherwise.
    """
    user = db.query(User).filter(User.email == email).first()
    if not user:
        return None
    if not verify_password(password, user.password_hash):
        return None
    return user


# ==================== User Authentication Dependencies ====================

def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
) -> User:
    """
    Get current authenticated user from JWT token.
    
    Args:
        token: JWT access token from Authorization header
        db: Database session
    
    Returns:
        Authenticated User object
    
    Raises:
        HTTPException: If token is invalid or user not found
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    # Decode token
    payload = decode_token(token, token_type="access")
    email = payload.get("sub")
    
    # Get user from database
    user = db.query(User).filter(User.email == email).first()
    
    if user is None:
        logger.warning(f"User not found: {email}")
        raise credentials_exception
    
    return user


def get_current_active_user(current_user: User = Depends(get_current_user)) -> User:
    """
    Get current active user (user must be active).
    
    Args:
        current_user: Current authenticated user
    
    Returns:
        Active User object
    
    Raises:
        HTTPException: If user is inactive
    """
    if not current_user.is_active:
        logger.warning(f"Inactive user attempted access: {current_user.email}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Inactive user"
        )
    
    return current_user


def get_verified_user(current_user: User = Depends(get_current_active_user)) -> User:
    """
    Get current verified user (email must be verified).
    
    Args:
        current_user: Current active user
    
    Returns:
        Verified User object
    
    Raises:
        HTTPException: If email is not verified
    """
    if not current_user.email_verified:
        logger.warning(f"Unverified user attempted access: {current_user.email}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Email not verified. Please check your email for verification link"
        )
    
    return current_user


# ==================== Role-Based Access Control ====================

def require_admin(current_user: User = Depends(get_current_active_user)) -> User:
    """
    Require admin role for access.
    
    Args:
        current_user: Current active user
    
    Returns:
        Admin User object
    
    Raises:
        HTTPException: If user is not an admin
    """
    if current_user.role != "admin":
        logger.warning(f"Non-admin user attempted admin access: {current_user.email}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )
    
    return current_user


def require_role(required_role: str):
    """
    Create a dependency that requires a specific role.
    
    Args:
        required_role: Role required for access
    
    Returns:
        Dependency function
    
    Example:
        @router.get("/moderator-only")
        def moderator_endpoint(user: User = Depends(require_role("moderator"))):
            ...
    """
    def role_checker(current_user: User = Depends(get_current_active_user)) -> User:
        if current_user.role != required_role:
            logger.warning(
                f"User {current_user.email} with role {current_user.role} "
                f"attempted to access {required_role}-only resource"
            )
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"{required_role.capitalize()} access required"
            )
        return current_user
    
    return role_checker


# ==================== Token Refresh ====================

def refresh_access_token(
    refresh_token: str,
    db: Session = Depends(get_db)
) -> dict:
    """
    Create new access token from refresh token.
    
    Args:
        refresh_token: Valid refresh token
        db: Database session
    
    Returns:
        Dictionary with new access token
    
    Raises:
        HTTPException: If refresh token is invalid
    """
    # Decode refresh token
    payload = decode_token(refresh_token, token_type="refresh")
    email = payload.get("sub")
    
    # Get user
    user = db.query(User).filter(User.email == email).first()
    
    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token"
        )
    
    # Create new access token
    access_token = create_access_token(data={"sub": user.email})
    
    return {
        "access_token": access_token,
        "token_type": "bearer"
    }