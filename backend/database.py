
import os
import pg8000
from dotenv import load_dotenv

load_dotenv()


def get_connection():
    return pg8000.connect(
        user=os.getenv("DB_USER", "postgres"),
        password=os.getenv("DB_PASSWORD"),
        host=os.getenv("DB_HOST", "localhost"),
        port=int(os.getenv("DB_PORT", "5432")),
        database=os.getenv("DB_NAME", "GreenPlate")
    )


def create_tables():
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS food_listings (
            id SERIAL PRIMARY KEY,
            title VARCHAR(150) NOT NULL,
            quantity VARCHAR(100) NOT NULL,
            food_type VARCHAR(100) NOT NULL,
            latitude FLOAT NOT NULL,
            longitude FLOAT NOT NULL,
            safe_hours INTEGER NOT NULL,
            status VARCHAR(30) DEFAULT 'available',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    connection.commit()
    cursor.close()
    connection.close()
