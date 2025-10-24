#!/usr/bin/env python3
"""
Quick test to verify backend can start and database connection works.
"""
import sys
import os

# Add backend to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

try:
    print("1. Testing imports...")
    from app.core.config import settings
    from app.core.database import engine, Base
    from app.models import User, UserProfile, Conversation, Message
    print("   ✅ All imports successful")

    print("\n2. Testing database connection...")
    with engine.connect() as conn:
        print("   ✅ Database connection successful")

    print("\n3. Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("   ✅ Tables created successfully")

    print("\n4. Verifying tables...")
    from sqlalchemy import inspect
    inspector = inspect(engine)
    tables = inspector.get_table_names()
    print(f"   ✅ Found {len(tables)} tables: {', '.join(tables)}")

    print("\n✅ Backend startup test PASSED!")
    print("\nNext: Start the server with: uvicorn app.main:app --reload")

except Exception as e:
    print(f"\n❌ Test FAILED: {str(e)}")
    import traceback
    traceback.print_exc()
    sys.exit(1)
