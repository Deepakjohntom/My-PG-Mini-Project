from fastapi import APIRouter, HTTPException, Depends
from database import get_db
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

router = APIRouter()

class BookingModel(BaseModel):
    id: str
    location_id: int
    user_name: str
    car_number: str
    entrance_time: str
    exit_time: str
    amount: float
    status: str = "confirmed"

# USER: Create new booking and reduce slot
@router.post("/bookings")
def create_booking(booking: BookingModel):
    db = get_db()
    cursor = db.cursor(dictionary=True)
    
    try:
        # Check slot availability first
        cursor.execute("SELECT available_slots FROM locations WHERE id = %s", (booking.location_id,))
        loc = cursor.fetchone()
        
        if not loc:
            raise HTTPException(status_code=404, detail="Location not found")
            
        if loc['available_slots'] <= 0:
            raise HTTPException(status_code=400, detail="No slots available")
            
        # 1. Reduce slot count
        cursor.execute("UPDATE locations SET available_slots = available_slots - 1 WHERE id = %s", (booking.location_id,))
        
        # 2. Insert booking record
        cursor.execute(
            """
            INSERT INTO bookings 
            (id, location_id, user_name, car_number, entrance_time, exit_time, amount, status)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (booking.id, booking.location_id, booking.user_name, booking.car_number, 
             booking.entrance_time, booking.exit_time, booking.amount, booking.status)
        )
        
        db.commit()
        return {"success": True, "message": "Booking confirmed"}
        
    except Exception as e:
        db.rollback()
        print(f"Booking Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        cursor.close()
        db.close()

# USER: Update/Confirm an existing booking
class UpdateBookingModel(BaseModel):
    user_name: str
    status: str = "confirmed"

@router.patch("/bookings/{booking_id}/confirm")
def confirm_booking(booking_id: str, update: UpdateBookingModel):
    db = get_db()
    cursor = db.cursor()
    
    try:
        # Check if booking exists
        cursor.execute("SELECT id FROM bookings WHERE id = %s", (booking_id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Booking not found")
            
        # Update the booking
        cursor.execute(
            "UPDATE bookings SET user_name = %s, status = %s WHERE id = %s",
            (update.user_name, update.status, booking_id)
        )
        db.commit()
        return {"success": True, "message": "Booking updated"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        cursor.close()
        db.close()

# ADMIN: Get all bookings
@router.get("/admin/bookings")
def get_all_bookings():
    db = get_db()
    cursor = db.cursor(dictionary=True)
    
    try:
        # improved query to join location details if needed, but for now simple select is enough
        # We can join with locations table to get location name for display
        query = """
        SELECT b.*, l.name as location_name, l.address 
        FROM bookings b
        LEFT JOIN locations l ON b.location_id = l.id
        ORDER BY b.created_at DESC
        """
        
        cursor.execute(query)
        return cursor.fetchall()
    finally:
        cursor.close()
        db.close()
