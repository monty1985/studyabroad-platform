#!/usr/bin/env python3
"""
Password reset utility for StudyAbroad.com
Usage: python reset_password.py <email> <new_password>
"""

import sys
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.core.config import settings
from app.core.security import get_password_hash
from app.models.user import User

def reset_password(email: str, new_password: str):
    """Reset password for a user."""
    # Create database connection
    engine = create_engine(settings.DATABASE_URL)
    SessionLocal = sessionmaker(bind=engine)
    db = SessionLocal()

    try:
        # Find user
        user = db.query(User).filter(User.email == email).first()

        if not user:
            print(f"❌ Error: User with email '{email}' not found")
            return False

        # Update password
        user.password_hash = get_password_hash(new_password)
        db.commit()

        print(f"✅ Password updated successfully for {email}")
        print(f"   User ID: {user.id}")
        print(f"   Name: {user.name}")
        return True

    except Exception as e:
        print(f"❌ Error: {e}")
        db.rollback()
        return False

    finally:
        db.close()

if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Usage: python reset_password.py <email> <new_password>")
        print("Example: python reset_password.py user@example.com newpassword123")
        sys.exit(1)

    email = sys.argv[1]
    new_password = sys.argv[2]

    if len(new_password) < 8:
        print("❌ Error: Password must be at least 8 characters")
        sys.exit(1)

    reset_password(email, new_password)
