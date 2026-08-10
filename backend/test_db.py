from app.database.db import engine

try:
    with engine.connect() as conn:
        print("✅ Connected to Supabase PostgreSQL Successfully!")
except Exception as e:
    print("❌ Connection Failed")
    print(e)