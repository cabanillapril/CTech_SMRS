import os
from sqlalchemy import create_engine, inspect
from dotenv import load_dotenv
from pathlib import Path

env_path = Path(__file__).parent.parent / "backend" / "app" / ".env"
load_dotenv(env_path)
db_url = os.getenv("DB_URL")

if not db_url:
    print("DB_URL not found")
    exit(1)

engine = create_engine(db_url)
inspector = inspect(engine)

if "STUDENTS" in inspector.get_table_names():
    print("Columns in STUDENTS table:")
    for column in inspector.get_columns("STUDENTS"):
        print(f"- {column['name']}")
else:
    print("STUDENTS table not found")
