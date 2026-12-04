"""Initialize Database Tables"""

import sys
from pathlib import Path

# Добавь путь к app
sys.path.insert(0, str(Path(__file__).parent))

def init_database():
    """Create all tables"""
    
    print(" Создание таблиц в базе данных...")
    
    try:
        from app.database import engine, Base, check_db_connection
        from app import models  # Импорт всех моделей
        
        # Проверь подключение
        print("Проверка подключения к БД...")
        if not check_db_connection():
            print(" Не удалось подключиться к базе данных!")
            print("\n Проверь:")
            print("   1. PostgreSQL запущен")
            print("   2. База 'ideaplatform' создана")
            print("   3. Пароль в .env правильный")
            return False
        
        print(" Подключение успешно")
        
        # Создай таблицы
        print("Создание таблиц...")
        Base.metadata.create_all(bind=engine)
        
        # Проверь созданные таблицы
        from sqlalchemy import inspect
        inspector = inspect(engine)
        tables = inspector.get_table_names()
        
        print(f"\n✅ Успешно создано таблиц: {len(tables)}")
        for table in sorted(tables):
            print(f"   {table}")
        
        return True
        
    except Exception as e:
        print(f"\n❌ Ошибка: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "main":
    success = init_database()
    if success:
        print("\nБаза данных готова!")
    else:
        print("\nИсправь ошибки и попробуй снова")
    sys.exit(0 if success else 1)