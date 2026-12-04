"""
Advanced Alembic environment configuration with extended features.
"""
from logging.config import fileConfig
import logging
import os
import sys
from pathlib import Path

from sqlalchemy import engine_from_config, pool, MetaData
from sqlalchemy.engine import Connection

from alembic import context

# Setup paths
BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.append(str(BASE_DIR))

# Import app components
from app.database import SQLALCHEMY_DATABASE_URL
from app.models import Base

# Alembic Config object
config = context.config

# Override sqlalchemy.url from environment
if SQLALCHEMY_DATABASE_URL:
    config.set_main_option("sqlalchemy.url", SQLALCHEMY_DATABASE_URL)

# Setup logging
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

logger = logging.getLogger('alembic.env')

# Target metadata
target_metadata = Base.metadata


def get_url():
    """Get database URL from config or environment."""
    url = config.get_main_option("sqlalchemy.url")
    if not url:
        raise ValueError(
            "Database URL not found. Please set DATABASE_URL environment variable "
            "or configure sqlalchemy.url in alembic.ini"
        )
    return url


def include_object(object, name, type_, reflected, compare_to):
    """
    Filter objects for autogenerate.
    
    Examples of filtering:
    - Ignore specific tables
    - Ignore temporary tables
    - Ignore certain schemas
    """
    # Ignore Alembic's own version table
    if type_ == "table" and name == "alembic_version":
        return False
    
    # Ignore PostGIS spatial_ref_sys table if using PostGIS
    if type_ == "table" and name == "spatial_ref_sys":
        return False
    
    # Ignore temporary tables
    if type_ == "table" and name.startswith("temp_"):
        logger.info(f"Ignoring temporary table: {name}")
        return False
    
    # Ignore test tables in production
    if type_ == "table" and name.startswith("test_") and os.getenv("ENVIRONMENT") == "production":
        logger.info(f"Ignoring test table in production: {name}")
        return False
    
    return True


def process_revision_directives(context, revision, directives):
    """
    Custom processing of migration directives.
    Useful for modifying autogenerate output.
    """
    # Пример: предотвращаем создание пустых миграций
    if config.cmd_opts and config.cmd_opts.autogenerate:
        script = directives[0]
        if script.upgrade_ops.is_empty():
            directives[:] = []
            logger.info("No changes detected - skipping migration generation")


def run_migrations_offline() -> None:
    """
    Run migrations in 'offline' mode.
    
    Generates SQL script without database connection.
    Useful for:
    - Generating SQL for manual review
    - Creating migration scripts for external execution
    - Working without database access
    """
    url = get_url()
    
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        compare_type=True,
        compare_server_default=True,
        include_object=include_object,
        # process_revision_directives=process_revision_directives,
    )

    with context.begin_transaction():
        logger.info("Running migrations in OFFLINE mode")
        context.run_migrations()
        logger.info("Migrations completed successfully")


def do_run_migrations(connection: Connection) -> None:
    """Execute migrations with the given connection."""
    context.configure(
        connection=connection,
        target_metadata=target_metadata,
        compare_type=True,
        compare_server_default=True,
        include_object=include_object,
        # process_revision_directives=process_revision_directives,
        # Опции для PostgreSQL
        transaction_per_migration=True,  # Каждая миграция в отдельной транзакции
        render_as_batch=False,
        include_schemas=True,
        # Опции для version table
        version_table="alembic_version",
        # version_table_schema=None,
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """
    Run migrations in 'online' mode.
    
    Creates engine and applies migrations to actual database.
    Standard mode for migration execution.
    """
    # Get configuration section
    configuration = config.get_section(config.config_ini_section) or {}
    configuration["sqlalchemy.url"] = get_url()
    
    # Additional connection arguments for PostgreSQL
    connect_args = {}
    
    # Enable SSL if specified
    if os.getenv("DB_SSL_REQUIRE", "false").lower() == "true":
        connect_args["sslmode"] = "require"
    
    # Set connection timeout
    connect_args["connect_timeout"] = int(os.getenv("DB_CONNECT_TIMEOUT", "10"))
    
    # Create engine
    connectable = engine_from_config(
        configuration,
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,  # No connection pooling for migrations
        connect_args=connect_args,
    )

    try:
        with connectable.connect() as connection:
            logger.info("Running migrations in ONLINE mode")
            logger.info(f"Database URL: {configuration['sqlalchemy.url'].split('@')[1]}")  # Hide credentials
            
            do_run_migrations(connection)
            
            logger.info("Migrations completed successfully")
            
    except Exception as e:
        logger.error(f"Migration failed: {str(e)}")
        raise
    finally:
        connectable.dispose()


# Main execution
if context.is_offline_mode():
    logger.info("Starting in OFFLINE mode")
    run_migrations_offline()
else:
    logger.info("Starting in ONLINE mode")
    run_migrations_online()
