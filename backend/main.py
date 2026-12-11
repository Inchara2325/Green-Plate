
import json
import logging
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from apscheduler.schedulers.background import BackgroundScheduler
from datetime import datetime
from pywebpush import webpush, WebPushException

from database import get_connection, create_tables

app = FastAPI(title="Green Plate API")
logger = logging.getLogger(__name__)
VAPID_PRIVATE_KEY_PATH = Path(__file__).with_name("vapid_private.pem")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


class FoodCreate(BaseModel):
    title: str
    quantity: str
    food_type: str
    latitude: float
    longitude: float
    safe_hours: int = Field(gt=0)
    donor_name: str = ""
    donor_phone: str = ""


class CompostCreate(BaseModel):
    name: str
    waste_type: str
    quantity: str
    location: str
    contact: str
    latitude: float | None = None
    longitude: float | None = None


class PushSubscriptionCreate(BaseModel):
    donor_phone: str
    subscription: dict


def expire_food_listings():
    connection = get_connection()
    cursor = connection.cursor()
    try:
        cursor.execute("""
            UPDATE food_listings
            SET status = 'expired'
            WHERE status = 'available'
              AND created_at + safe_hours * INTERVAL '1 hour'
                  <= CURRENT_TIMESTAMP
        """)
        connection.commit()
    finally:
        cursor.close()
        connection.close()


@app.on_event("startup")
def startup():
    create_tables()
    connection = get_connection()
    cursor = connection.cursor()
    try:
        cursor.execute("""
            ALTER TABLE food_listings
            ADD COLUMN IF NOT EXISTS donor_name VARCHAR(150) DEFAULT ''
        """)
        cursor.execute("""
            ALTER TABLE food_listings
            ADD COLUMN IF NOT EXISTS donor_phone VARCHAR(20) DEFAULT ''
        """)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS compost_requests (
                id SERIAL PRIMARY KEY,
                waste_type VARCHAR(150) NOT NULL,
                quantity VARCHAR(100) NOT NULL,
                location TEXT NOT NULL,
                contact VARCHAR(20) NOT NULL,
                latitude DOUBLE PRECISION,
                longitude DOUBLE PRECISION,
                status VARCHAR(30) DEFAULT 'pending',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        cursor.execute("""
            ALTER TABLE compost_requests
            ADD COLUMN IF NOT EXISTS name VARCHAR(150) DEFAULT ''
        """)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS push_subscriptions (
                id SERIAL PRIMARY KEY,
                donor_phone VARCHAR(20) NOT NULL,
                endpoint TEXT UNIQUE NOT NULL,
                subscription JSONB NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        connection.commit()
    finally:
        cursor.close()
        connection.close()

    scheduler = BackgroundScheduler()
    scheduler.add_job(expire_food_listings, "interval", minutes=1)
    scheduler.start()


@app.get("/")
def home():
    return {"message": "Welcome to Green Plate!"}


@app.get("/health")
def health():
    return {"status": "Backend is working"}


@app.post("/listings")
def add_listing(food: FoodCreate):
    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            """
            INSERT INTO food_listings
            (title, quantity, food_type, latitude,
             longitude, safe_hours, donor_name, donor_phone)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            RETURNING id, title, quantity, food_type,
                      latitude, longitude, safe_hours, status,
                      donor_name, donor_phone
            """,
            (
                food.title,
                food.quantity,
                food.food_type,
                food.latitude,
                food.longitude,
                food.safe_hours,
                food.donor_name,
                food.donor_phone
            )
        )

        result = cursor.fetchone()
        connection.commit()

        return {
            "id": result[0],
            "title": result[1],
            "quantity": result[2],
            "food_type": result[3],
            "latitude": result[4],
            "longitude": result[5],
            "safe_hours": result[6],
            "status": result[7],
            "donor_name": result[8],
            "donor_phone": result[9]
        }

    finally:
        cursor.close()
        connection.close()


@app.get("/listings")
def get_listings():
    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute("""
            UPDATE food_listings
            SET status = 'expired'
            WHERE status = 'available'
              AND created_at + safe_hours * INTERVAL '1 hour'
                  <= CURRENT_TIMESTAMP
        """)

        cursor.execute("""
            SELECT id, title, quantity, food_type,
                   latitude, longitude, safe_hours, status,
                   donor_name, donor_phone
            FROM food_listings
            WHERE status = 'available'
            ORDER BY id DESC
        """)

        rows = cursor.fetchall()
        connection.commit()

        return [
            {
                "id": row[0],
                "title": row[1],
                "quantity": row[2],
                "food_type": row[3],
                "latitude": row[4],
                "longitude": row[5],
                "safe_hours": row[6],
                "status": row[7],
                "donor_name": row[8],
                "donor_phone": row[9]
            }
            for row in rows
        ]

    finally:
        cursor.close()
        connection.close()


@app.delete("/listings/{food_id}")
def delete_listing(food_id: int):
    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            "DELETE FROM food_listings WHERE id = %s RETURNING id",
            (food_id,)
        )

        deleted = cursor.fetchone()
        connection.commit()

        if not deleted:
            raise HTTPException(
                status_code=404,
                detail="Food donation not found"
            )

        return {"message": "Food donation deleted successfully"}

    finally:
        cursor.close()
        connection.close()


@app.post("/listings/{food_id}/accept")
def accept_food(food_id: int):
    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            """
            UPDATE food_listings
            SET status = 'expired'
            WHERE id = %s
              AND status = 'available'
              AND created_at + safe_hours * INTERVAL '1 hour'
                  <= CURRENT_TIMESTAMP
            """,
            (food_id,)
        )

        cursor.execute(
            """
            UPDATE food_listings
            SET status = 'accepted'
            WHERE id = %s
              AND status = 'available'
              AND created_at + safe_hours * INTERVAL '1 hour'
                  > CURRENT_TIMESTAMP
            RETURNING id, title, status, donor_phone
            """,
            (food_id,)
        )

        result = cursor.fetchone()
        if not result:
            connection.commit()
            raise HTTPException(
                status_code=409,
                detail="Food is unavailable or already accepted"
            )

        connection.commit()

        donor_phone = result[3]
        if donor_phone:
            cursor.execute(
                """
                SELECT id, subscription
                FROM push_subscriptions
                WHERE donor_phone = %s
                """,
                (donor_phone,)
            )

            subscriptions = cursor.fetchall()
            notification_data = json.dumps({
                "title": "Green Plate",
                "body": "Your food donation has been accepted!",
                "url": "/donor"
            })

            for subscription_id, subscription in subscriptions:
                try:
                    subscription_info = (
                        json.loads(subscription)
                        if isinstance(subscription, str)
                        else subscription
                    )

                    webpush(
                        subscription_info=subscription_info,
                        data=notification_data,
                        vapid_private_key=str(VAPID_PRIVATE_KEY_PATH),
                        vapid_claims={
                            "sub": "mailto:inchara235@gmail.com"
                        }
                    )
                except WebPushException as error:
                    status_code = (
                        error.response.status_code
                        if error.response is not None
                        else None
                    )

                    if status_code in (404, 410):
                        cursor.execute(
                            "DELETE FROM push_subscriptions WHERE id = %s",
                            (subscription_id,)
                        )
                        connection.commit()
                    else:
                        logger.exception(
                            "Failed to send push notification for donor %s",
                            donor_phone
                        )
                except Exception:
                    logger.exception(
                        "Unexpected push notification error for donor %s",
                        donor_phone
                    )

        return {
            "message": "Food accepted successfully!",
            "id": result[0],
            "title": result[1],
            "status": result[2]
        }

    finally:
        cursor.close()
        connection.close()


@app.post("/compost")
def add_compost_request(compost: CompostCreate):
    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            """
            INSERT INTO compost_requests
            (name, waste_type, quantity, location, contact, latitude, longitude)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            RETURNING id, name, waste_type, quantity, location,
                      contact, latitude, longitude, status, created_at
            """,
            (
                compost.name,
                compost.waste_type,
                compost.quantity,
                compost.location,
                compost.contact,
                compost.latitude,
                compost.longitude
            )
        )

        result = cursor.fetchone()
        connection.commit()

        return {
            "id": result[0],
            "name": result[1],
            "waste_type": result[2],
            "quantity": result[3],
            "location": result[4],
            "contact": result[5],
            "latitude": result[6],
            "longitude": result[7],
            "status": result[8],
            "created_at": result[9]
        }

    finally:
        cursor.close()
        connection.close()


@app.get("/compost")
def get_compost_requests():
    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute("""
            SELECT id, name, waste_type, quantity, location,
                   contact, latitude, longitude, status, created_at
            FROM compost_requests
            ORDER BY id DESC
        """)

        rows = cursor.fetchall()

        return [
            {
                "id": row[0],
                "name": row[1],
                "waste_type": row[2],
                "quantity": row[3],
                "location": row[4],
                "contact": row[5],
                "latitude": row[6],
                "longitude": row[7],
                "status": row[8],
                "created_at": row[9]
            }
            for row in rows
        ]

    finally:
        cursor.close()
        connection.close()


@app.post("/compost/{request_id}/accept")
def accept_compost_request(request_id: int):
    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            """
            UPDATE compost_requests
            SET status = 'accepted'
            WHERE id = %s AND status = 'pending'
            RETURNING id, name, status
            """,
            (request_id,)
        )

        result = cursor.fetchone()
        if not result:
            connection.commit()
            raise HTTPException(
                status_code=409,
                detail="Compost request is unavailable or already accepted"
            )

        connection.commit()
        return {
            "message": "Compost request accepted successfully!",
            "id": result[0],
            "name": result[1],
            "status": result[2]
        }

    finally:
        cursor.close()
        connection.close()


@app.delete("/compost/{request_id}")
def delete_compost_request(request_id: int):
    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            "DELETE FROM compost_requests WHERE id = %s RETURNING id",
            (request_id,)
        )

        deleted = cursor.fetchone()
        connection.commit()

        if not deleted:
            raise HTTPException(
                status_code=404,
                detail="Compost request not found"
            )

        return {"message": "Compost request deleted successfully"}

    finally:
        cursor.close()
        connection.close()


@app.post("/notifications/subscribe")
def save_push_subscription(data: PushSubscriptionCreate):
    if not data.donor_phone.strip():
        raise HTTPException(
            status_code=400,
            detail="Donor phone number is required."
        )

    endpoint = data.subscription.get("endpoint")
    if not endpoint:
        raise HTTPException(
            status_code=400,
            detail="Invalid browser subscription."
        )

    connection = get_connection()
    cursor = connection.cursor()

    try:
        cursor.execute(
            """
            INSERT INTO push_subscriptions
                (donor_phone, endpoint, subscription)
            VALUES (%s, %s, %s::jsonb)
            ON CONFLICT (endpoint)
            DO UPDATE SET
                donor_phone = EXCLUDED.donor_phone,
                subscription = EXCLUDED.subscription
            """,
            (
                data.donor_phone,
                endpoint,
                json.dumps(data.subscription)
            )
        )
        connection.commit()

        return {"message": "Push subscription saved successfully."}

    finally:
        cursor.close()
        connection.close()
