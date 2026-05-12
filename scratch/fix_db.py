import os
from sqlalchemy import create_engine, inspect, text
from dotenv import load_dotenv
from pathlib import Path

env_path = Path(__file__).parent.parent / "backend" / "app" / ".env"
load_dotenv(env_path)
db_url = os.getenv("DB_URL")

if not db_url:
    print("DB_URL not found")
    exit(1)

engine = create_engine(db_url)

with engine.connect() as conn:
    print("Renaming 'adress' to 'address' in STUDENTS table...")
    try:
        conn.execute(text('ALTER TABLE "STUDENTS" RENAME COLUMN "adress" TO "address"'))
        conn.commit()
        print("Success!")
    except Exception as e:
        print(f"Error: {e}")

inspector = inspect(engine)
for table in inspector.get_table_names():
    print(f"\nColumns in {table} table:")
    for column in inspector.get_columns(table):
        print(f"- {column['name']}")
