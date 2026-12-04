"""Initial migration - create all tables

Revision ID: 001_initial_migration
Revises: 
Create Date: 2024-01-15 10:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = '001_initial_migration'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Создание ENUM типов для PostgreSQL
    user_role_enum = postgresql.ENUM('user', 'moderator', 'admin', name='user_role', create_type=True)
    user_role_enum.create(op.get_bind(), checkfirst=True)
    
    idea_status_enum = postgresql.ENUM('draft', 'submitted', 'under_review', 'approved', 'rejected', 'archived', name='idea_status', create_type=True)
    idea_status_enum.create(op.get_bind(), checkfirst=True)
    
    idea_category_enum = postgresql.ENUM('technology', 'business', 'social', 'education', 'other', name='idea_category', create_type=True)
    idea_category_enum.create(op.get_bind(), checkfirst=True)
    
    project_status_enum = postgresql.ENUM('planning', 'in_progress', 'completed', 'on_hold', 'cancelled', name='project_status', create_type=True)
    project_status_enum.create(op.get_bind(), checkfirst=True)
    
    team_member_role_enum = postgresql.ENUM('owner', 'admin', 'member', name='team_member_role', create_type=True)
    team_member_role_enum.create(op.get_bind(), checkfirst=True)
    
    vote_type_enum = postgresql.ENUM('upvote', 'downvote', name='vote_type', create_type=True)
    vote_type_enum.create(op.get_bind(), checkfirst=True)

    # Таблица users
    op.create_table(
        'users',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('email', sa.String(length=255), nullable=False),
        sa.Column('password_hash', sa.String(length=255), nullable=False),
        sa.Column('full_name', sa.String(length=255), nullable=False),
        sa.Column('role', postgresql.ENUM('user', 'moderator', 'admin', name='user_role', create_type=False), 
                  nullable=False, server_default='user'),
        sa.Column('department', sa.String(length=255), nullable=True),
        sa.Column('position', sa.String(length=255), nullable=True),
        sa.Column('bio', sa.Text(), nullable=True),
        sa.Column('avatar_url', sa.String(length=500), nullable=True),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('is_verified', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), onupdate=sa.text('now()'), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('email')
    )
    op.create_index('ix_users_email', 'users', ['email'], unique=True)
    op.create_index('ix_users_full_name', 'users', ['full_name'], unique=False)


    # Таблица ideas
    op.create_table(
        'ideas',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('title', sa.String(length=200), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('category', postgresql.ENUM('technology', 'business', 'social', 'education', 'other', 
                                               name='idea_category', create_type=False), nullable=False),
        sa.Column('status', postgresql.ENUM('draft', 'submitted', 'under_review', 'approved', 'rejected', 'archived', 
                                             name='idea_status', create_type=False), 
                  nullable=False, server_default='submitted'),
        sa.Column('author_id', sa.Integer(), nullable=False),
        sa.Column('tags', postgresql.ARRAY(sa.String()), nullable=True),
        sa.Column('attachments', postgresql.JSONB(), nullable=True),  # [{filename: str, url: str, size: int}]
        
        # AI Analysis результаты
        sa.Column('ai_analysis_requested', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('ai_analysis_completed', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('ai_analysis', postgresql.JSONB(), nullable=True),  # Полный JSON ответ от AI
        sa.Column('ai_feasibility_score', sa.Integer(), nullable=True),  # 0-100
        sa.Column('ai_value_assessment', sa.String(length=50), nullable=True),  # low, medium, high, very_high
        sa.Column('ai_estimated_duration', sa.String(length=100), nullable=True),  # "4-6 months"
        sa.Column('ai_analysis_date', sa.DateTime(timezone=True), nullable=True),
        
        # Метрики
        sa.Column('views_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('votes_count', sa.Integer(), nullable=False, server_default='0'),  # upvotes - downvotes
        sa.Column('comments_count', sa.Integer(), nullable=False, server_default='0'),
        
        # Timestamps
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), onupdate=sa.text('now()'), nullable=False),
        sa.Column('published_at', sa.DateTime(timezone=True), nullable=True),
        
        sa.ForeignKeyConstraint(['author_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_ideas_author_id', 'ideas', ['author_id'], unique=False)
    op.create_index('ix_ideas_status', 'ideas', ['status'], unique=False)
    op.create_index('ix_ideas_category', 'ideas', ['category'], unique=False)
    op.create_index('ix_ideas_created_at', 'ideas', ['created_at'], unique=False)
    op.create_index('ix_ideas_votes_count', 'ideas', ['votes_count'], unique=False)

    # Таблица votes
    op.create_table(
        'votes',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('idea_id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('vote_type', postgresql.ENUM('upvote', 'downvote', name='vote_type', create_type=False), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), onupdate=sa.text('now()'), nullable=False),
        
        sa.ForeignKeyConstraint(['idea_id'], ['ideas.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('idea_id', 'user_id', name='unique_vote_per_user_per_idea')
    )
    op.create_index('ix_votes_idea_id', 'votes', ['idea_id'], unique=False)
    op.create_index('ix_votes_user_id', 'votes', ['user_id'], unique=False)


    # Таблица comments
    op.create_table(
        'comments',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('idea_id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('parent_id', sa.Integer(), nullable=True),  # Для вложенных комментариев (MVP - не используем)
        sa.Column('text', sa.Text(), nullable=False),
        sa.Column('is_edited', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), onupdate=sa.text('now()'), nullable=False),
        
        sa.ForeignKeyConstraint(['idea_id'], ['ideas.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['parent_id'], ['comments.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_comments_idea_id', 'comments', ['idea_id'], unique=False)
    op.create_index('ix_comments_user_id', 'comments', ['user_id'], unique=False)
    op.create_index('ix_comments_created_at', 'comments', ['created_at'], unique=False)

    # Таблица projects
    op.create_table(
        'projects',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('idea_id', sa.Integer(), nullable=True),  # Nullable, т.к. проект может быть создан без идеи
        sa.Column('title', sa.String(length=200), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('status', postgresql.ENUM('planning', 'in_progress', 'completed', 'on_hold', 'cancelled', 
                                             name='project_status', create_type=False), 
                  nullable=False, server_default='planning'),
        sa.Column('owner_id', sa.Integer(), nullable=False),
        sa.Column('team_id', sa.Integer(), nullable=True),
        
        # Даты и дедлайны
        sa.Column('start_date', sa.Date(), nullable=True),
        sa.Column('end_date', sa.Date(), nullable=True),
        sa.Column('estimated_duration_days', sa.Integer(), nullable=True),
        
        # Прогресс
        sa.Column('progress_percentage', sa.Integer(), nullable=False, server_default='0'),  # 0-100
        
        # Ресурсы
        sa.Column('budget', sa.Numeric(precision=12, scale=2), nullable=True),
        sa.Column('resources', postgresql.JSONB(), nullable=True),  # {human: [], technical: [], financial: ""}
        
        # Метрики
        sa.Column('milestones_count', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('milestones_completed', sa.Integer(), nullable=False, server_default='0'),
        
        # Timestamps
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), onupdate=sa.text('now()'), nullable=False),
        
        sa.ForeignKeyConstraint(['idea_id'], ['ideas.id'], ondelete='SET NULL'),
        sa.ForeignKeyConstraint(['owner_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_projects_owner_id', 'projects', ['owner_id'], unique=False)
    op.create_index('ix_projects_status', 'projects', ['status'], unique=False)
    op.create_index('ix_projects_idea_id', 'projects', ['idea_id'], unique=False)


    # Таблица project_milestones
    op.create_table(
        'project_milestones',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('project_id', sa.Integer(), nullable=False),
        sa.Column('title', sa.String(length=200), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('due_date', sa.Date(), nullable=True),
        sa.Column('is_completed', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('completed_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('order_index', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), onupdate=sa.text('now()'), nullable=False),
        
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_milestones_project_id', 'project_milestones', ['project_id'], unique=False)

    # Таблица teams
    op.create_table(
        'teams',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('name', sa.String(length=200), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('owner_id', sa.Integer(), nullable=False),
        sa.Column('avatar_url', sa.String(length=500), nullable=True),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('members_count', sa.Integer(), nullable=False, server_default='1'),  # owner
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), onupdate=sa.text('now()'), nullable=False),
        
        sa.ForeignKeyConstraint(['owner_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_teams_owner_id', 'teams', ['owner_id'], unique=False)
    op.create_index('ix_teams_name', 'teams', ['name'], unique=False)

    # Таблица team_members
    op.create_table(
        'team_members',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('team_id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('role', postgresql.ENUM('owner', 'admin', 'member', name='team_member_role', create_type=False), 
                  nullable=False, server_default='member'),
        sa.Column('joined_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        
        sa.ForeignKeyConstraint(['team_id'], ['teams.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('team_id', 'user_id', name='unique_team_member')
    )
    op.create_index('ix_team_members_team_id', 'team_members', ['team_id'], unique=False)
    op.create_index('ix_team_members_user_id', 'team_members', ['user_id'], unique=False)

    # Добавляем foreign key от projects к teams (после создания teams)
    op.create_foreign_key(
        'fk_projects_team_id',
        'projects', 'teams',
        ['team_id'], ['id'],
        ondelete='SET NULL'
    )
    op.create_index('ix_projects_team_id', 'projects', ['team_id'], unique=False)


    # Таблица notifications (для будущего расширения)
    op.create_table(
        'notifications',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('title', sa.String(length=255), nullable=False),
        sa.Column('message', sa.Text(), nullable=False),
        sa.Column('type', sa.String(length=50), nullable=False),  # comment, vote, status_change, mention, etc.
        sa.Column('related_entity_type', sa.String(length=50), nullable=True),  # idea, project, team
        sa.Column('related_entity_id', sa.Integer(), nullable=True),
        sa.Column('is_read', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_notifications_user_id', 'notifications', ['user_id'], unique=False)
    op.create_index('ix_notifications_is_read', 'notifications', ['is_read'], unique=False)
    op.create_index('ix_notifications_created_at', 'notifications', ['created_at'], unique=False)


def downgrade() -> None:
    # Удаляем таблицы в обратном порядке (учитывая foreign keys)
    op.drop_index('ix_notifications_created_at', table_name='notifications')
    op.drop_index('ix_notifications_is_read', table_name='notifications')
    op.drop_index('ix_notifications_user_id', table_name='notifications')
    op.drop_table('notifications')
    
    op.drop_index('ix_team_members_user_id', table_name='team_members')
    op.drop_index('ix_team_members_team_id', table_name='team_members')
    op.drop_table('team_members')
    
    op.drop_index('ix_teams_name', table_name='teams')
    op.drop_index('ix_teams_owner_id', table_name='teams')
    op.drop_table('teams')
    
    op.drop_index('ix_milestones_project_id', table_name='project_milestones')
    op.drop_table('project_milestones')
    
    op.drop_index('ix_projects_team_id', table_name='projects')
    op.drop_index('ix_projects_idea_id', table_name='projects')
    op.drop_index('ix_projects_status', table_name='projects')
    op.drop_index('ix_projects_owner_id', table_name='projects')
    op.drop_table('projects')
    
    op.drop_index('ix_comments_created_at', table_name='comments')
    op.drop_index('ix_comments_user_id', table_name='comments')
    op.drop_index('ix_comments_idea_id', table_name='comments')
    op.drop_table('comments')
    
    op.drop_index('ix_votes_user_id', table_name='votes')
    op.drop_index('ix_votes_idea_id', table_name='votes')
    op.drop_table('votes')
    
    op.drop_index('ix_ideas_votes_count', table_name='ideas')
    op.drop_index('ix_ideas_created_at', table_name='ideas')
    op.drop_index('ix_ideas_category', table_name='ideas')
    op.drop_index('ix_ideas_status', table_name='ideas')
    op.drop_index('ix_ideas_author_id', table_name='ideas')
    op.drop_table('ideas')
    
    op.drop_index('ix_users_full_name', table_name='users')
    op.drop_index('ix_users_email', table_name='users')
    op.drop_table('users')
    
    # Удаляем ENUM типы
    sa.Enum(name='vote_type').drop(op.get_bind(), checkfirst=True)
    sa.Enum(name='team_member_role').drop(op.get_bind(), checkfirst=True)
    sa.Enum(name='project_status').drop(op.get_bind(), checkfirst=True)
    sa.Enum(name='idea_category').drop(op.get_bind(), checkfirst=True)
    sa.Enum(name='idea_status').drop(op.get_bind(), checkfirst=True)
    sa.Enum(name='user_role').drop(op.get_bind(), checkfirst=True)
