#!/usr/bin/env python3
"""Test that .env is loaded correctly."""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.core.config import settings, ENV_FILE

print(f"ENV_FILE path: {ENV_FILE}")
print(f"ENV_FILE exists: {ENV_FILE.exists()}")
print(f"\nLoaded settings:")
print(f"DATABASE_URL: {settings.DATABASE_URL}")
print(f"SECRET_KEY: {settings.SECRET_KEY[:20]}...")
print(f"OPENAI_API_KEY: {settings.OPENAI_API_KEY[:10]}...")
print(f"ALLOWED_ORIGINS: {settings.ALLOWED_ORIGINS}")
print(f"ENVIRONMENT: {settings.ENVIRONMENT}")
