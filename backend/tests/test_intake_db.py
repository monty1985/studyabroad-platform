"""
Test script to verify intake service database models
"""

import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from app.core.database import Base, engine
from app.models.user import User, UserProfile
from intake_service.models import IntakeSession, IntakeTask

# Create all tables
print("Creating database tables...")
Base.metadata.create_all(bind=engine)

print("\n✅ All tables created successfully!")

# List all tables
from sqlalchemy import inspect
inspector = inspect(engine)
tables = inspector.get_table_names()

print(f"\n📊 Found {len(tables)} tables in database:")
for table in sorted(tables):
    print(f"  - {table}")

# Check if our new tables exist
if 'intake_sessions' in tables:
    print("\n✅ intake_sessions table created!")
else:
    print("\n❌ intake_sessions table NOT found!")

if 'intake_tasks' in tables:
    print("✅ intake_tasks table created!")
else:
    print("❌ intake_tasks table NOT found!")
