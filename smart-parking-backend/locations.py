from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from database import get_db
import re
import os, shutil, io
import numpy as np
import cv2
# import easyocr (Moved to get_reader for performance)
from PIL import Image
from dotenv import load_dotenv

load_dotenv()

# Initialize EasyOCR reader (English only, lazy-load)
_easy_reader = None

def get_reader():
    global _easy_reader
    if _easy_reader is None:
        import easyocr # Heavy import
        _easy_reader = easyocr.Reader(['en'], gpu=False) # GPU False for stability on CPU machines
    return _easy_reader

router = APIRouter()

# ADMIN: Add new location
@router.post("/admin/location")
def add_location(
    name: str = Form(...),
    place_name: str = Form(""),
    address: str = Form(...),
    price_per_hour: int = Form(...),
    total_slots: int = Form(...),
    image: UploadFile = File(...)
):
    db = get_db()
    cursor = db.cursor()

    try:
        # Define absolute path for uploads
        BASE_DIR = os.path.dirname(os.path.abspath(__file__))
        UPLOAD_DIR = os.path.join(BASE_DIR, "uploads")
        os.makedirs(UPLOAD_DIR, exist_ok=True)

        image_path = os.path.join(UPLOAD_DIR, image.filename)
        with open(image_path, "wb") as buffer:
            shutil.copyfileobj(image.file, buffer)

        cursor.execute(
            """
            INSERT INTO locations
            (name, place_name, address, price_per_hour, total_slots, available_slots, image)
            VALUES (%s,%s,%s,%s,%s,%s,%s)
            """,
            (name, place_name, address, price_per_hour, total_slots, total_slots, image.filename)
        )

        db.commit()
        return {"success": True}
    finally:
        cursor.close()
        db.close()

# PUBLIC: Get all locations
@router.get("/locations")
def list_locations():
    db = get_db()
    cursor = db.cursor(dictionary=True)
    try:
        cursor.execute("SELECT * FROM locations")
        return cursor.fetchall()
    finally:
        cursor.close()
        db.close()

# PUBLIC: Book a slot (Reduce availability)
@router.post("/book-slot/{location_id}")
def book_slot(location_id: int):
    db = get_db()
    cursor = db.cursor(dictionary=True)
    
    try:
        cursor.execute("SELECT available_slots FROM locations WHERE id = %s", (location_id,))
        location = cursor.fetchone()
        
        if not location:
            raise HTTPException(status_code=404, detail="Location not found")
            
        if location["available_slots"] > 0:
            cursor.execute("UPDATE locations SET available_slots = available_slots - 1 WHERE id = %s", (location_id,))
            db.commit()
            return {"success": True, "message": "Slot reserved"}
        else:
            raise HTTPException(status_code=400, detail="No slots available")
    finally:
        cursor.close()
        db.close()

# ADMIN: Delete location
@router.delete("/admin/location/{location_id}")
def delete_location(location_id: int):
    db = get_db()
    cursor = db.cursor()
    
    try:
        # Delete associated bookings first to avoid foreign key constraint error
        cursor.execute("DELETE FROM bookings WHERE location_id = %s", (location_id,))
        
        # Then delete the location
        cursor.execute("DELETE FROM locations WHERE id = %s", (location_id,))
        db.commit()
        return {"success": True}
    finally:
        cursor.close()
        db.close()

from typing import Optional

# ADMIN: Update location
@router.put("/admin/location/{location_id}")
def update_location(
    location_id: int,
    name: str = Form(...),
    place_name: str = Form(""),
    address: str = Form(...),
    price_per_hour: int = Form(...),
    total_slots: int = Form(...),
    image: Optional[UploadFile] = File(None)
):
    db = get_db()
    cursor = db.cursor(dictionary=True)
    
    try:
        # Get current slots info
        cursor.execute("SELECT total_slots, available_slots FROM locations WHERE id = %s", (location_id,))
        current_loc = cursor.fetchone()
        
        if not current_loc:
            raise HTTPException(status_code=404, detail="Location not found")
            
        slot_diff = total_slots - current_loc['total_slots']
        new_available_slots = current_loc['available_slots'] + slot_diff
        
        if new_available_slots < 0:
            new_available_slots = 0 # Prevent negative slots if reducing capacity below booked amount
        
        if image:
            # Update with new image
            BASE_DIR = os.path.dirname(os.path.abspath(__file__))
            UPLOAD_DIR = os.path.join(BASE_DIR, "uploads")
            os.makedirs(UPLOAD_DIR, exist_ok=True)
            
            image_path = os.path.join(UPLOAD_DIR, image.filename)
            with open(image_path, "wb") as buffer:
                shutil.copyfileobj(image.file, buffer)
                
            cursor.execute(
                """
                UPDATE locations 
                SET name=%s, place_name=%s, address=%s, price_per_hour=%s, total_slots=%s, available_slots=%s, image=%s 
                WHERE id=%s
                """,
                (name, place_name, address, price_per_hour, total_slots, new_available_slots, image.filename, location_id)
            )
        else:
            # Update without changing image
            cursor.execute(
                """
                UPDATE locations 
                SET name=%s, place_name=%s, address=%s, price_per_hour=%s, total_slots=%s, available_slots=%s 
                WHERE id=%s
                """,
                (name, place_name, address, price_per_hour, total_slots, new_available_slots, location_id)
            )

        db.commit()
        return {"success": True}
    finally:
        cursor.close()
        db.close()


# ── Helpers ───────────────────────────────────────────────────────────────────

def preprocess_for_ocr(img_cv):
    """Grayscale → denoise → adaptive threshold → sharpen."""
    gray = cv2.cvtColor(img_cv, cv2.COLOR_BGR2GRAY)
    # Scale up small images for better OCR
    h, w = gray.shape
    if w < 400:
        gray = cv2.resize(gray, (w * 2, h * 2), interpolation=cv2.INTER_CUBIC)
    denoised = cv2.bilateralFilter(gray, 11, 17, 17)
    _, thresh = cv2.threshold(denoised, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    kernel = np.array([[0, -1, 0], [-1, 5, -1], [0, -1, 0]])
    sharpened = cv2.filter2D(thresh, -1, kernel)
    return sharpened


def find_plate_regions(img_cv):
    """Use edge detection + contours to find rectangular license plate regions."""
    gray = cv2.cvtColor(img_cv, cv2.COLOR_BGR2GRAY)
    blur = cv2.bilateralFilter(gray, 11, 17, 17)
    edges = cv2.Canny(blur, 30, 200)

    contours, _ = cv2.findContours(edges.copy(), cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
    # Sort largest contours first
    contours = sorted(contours, key=cv2.contourArea, reverse=True)[:30]

    candidates = []
    img_h, img_w = img_cv.shape[:2]

    for cnt in contours:
        peri = cv2.arcLength(cnt, True)
        approx = cv2.approxPolyDP(cnt, 0.02 * peri, True)
        if len(approx) == 4:
            x, y, w, h = cv2.boundingRect(approx)
            # Plate aspect ratio: roughly 2:1 to 6:1 wide
            if w < h or w > 8 * h:
                continue
            # Plate should be at least 5% of image width and not too large
            if w < img_w * 0.05 or w > img_w * 0.9:
                continue
            candidates.append((x, y, w, h))

    return candidates


INDIAN_STATE_CODES = {
    "AN","AP","AR","AS","BR","CH","CG","DN","DD","DL","GA","GJ",
    "HR","HP","JK","JH","KA","KL","LA","LD","MP","MH","MN","ML",
    "MZ","NL","OD","OR","PB","PY","RJ","SK","TN","TS","TR",
    "UP","UK","WB"
}

PLATE_RE = re.compile(r'[A-Z]{2}\s*\d{1,2}\s*[A-Z]{0,3}\s*\d{4}')


def ocr_region(img_cv) -> str | None:
    """Run EasyOCR on an image and return the best Indian plate match."""
    reader = get_reader()
    
    try:
        # EasyOCR readtext returns: [([[x,y], [x,y], [x,y], [x,y]], text, confidence), ...]
        results = reader.readtext(img_cv)
    except Exception as e:
        print(f"[OCR] EasyOCR Error: {e}")
        return None

    best_candidate = None
    max_confidence = 0.0

    for (bbox, text, conf) in results:
        raw = text.upper().strip()
        print(f"[OCR] EasyOCR read: '{raw}' (conf={conf:.2f})")
        
        # Cleaned version for validation
        cleaned = re.sub(r'[^A-Z0-9]', '', raw)
        
        # Validation Rule 1: Standard Indian Plate Regex
        match = PLATE_RE.search(re.sub(r'[^A-Z0-9 ]', ' ', raw))
        if match:
            candidate = re.sub(r'[^A-Z0-9]', '', match.group())
            if len(candidate) >= 7 and candidate[:2] in INDIAN_STATE_CODES:
                if conf > max_confidence:
                    best_candidate = candidate
                    max_confidence = conf
                    continue

        # Validation Rule 2: Cleaned string with state code
        if 7 <= len(cleaned) <= 11 and cleaned[:2] in INDIAN_STATE_CODES:
            if conf > max_confidence:
                best_candidate = cleaned
                max_confidence = conf
                continue

        # Validation Rule 3: Relaxed – starting with 2 letters + 4 digits
        if 6 <= len(cleaned) <= 12 and cleaned[:2].isalpha() and sum(c.isdigit() for c in cleaned) >= 4:
            if conf > max_confidence:
                best_candidate = cleaned
                max_confidence = conf

    return best_candidate


# PUBLIC: Detect license plate – OpenCV → crop → preprocess → EasyOCR → Regex
@router.post("/detect-plate")
async def detect_plate(image: UploadFile = File(...)):
    try:
        content = await image.read()

        # Step 1: Decode image
        img_np = np.frombuffer(content, dtype=np.uint8)
        img_cv = cv2.imdecode(img_np, cv2.IMREAD_COLOR)
        if img_cv is None:
            return {"success": False, "error": "Could not decode image. Upload a valid JPG or PNG."}

        print(f"[detect-plate] Image shape: {img_cv.shape}")

        # Step 2 & 3: Find candidate plate regions using contour detection
        plate_regions = find_plate_regions(img_cv)
        print(f"[detect-plate] Found {len(plate_regions)} candidate regions")

        plate_text = None

        # Step 4 & 5: Crop each candidate, preprocess, and run Tesseract
        for (x, y, w, h) in plate_regions:
            # Add a small padding
            pad = 5
            x1 = max(0, x - pad)
            y1 = max(0, y - pad)
            x2 = min(img_cv.shape[1], x + w + pad)
            y2 = min(img_cv.shape[0], y + h + pad)
            cropped = img_cv[y1:y2, x1:x2]
            text = ocr_region(cropped)
            print(f"[detect-plate] Region ({x},{y},{w},{h}) → OCR: {text}")
            if text:
                plate_text = text
                break

        # Step 6: Fallback — try the full image
        if not plate_text:
            print("[detect-plate] Trying full image OCR as fallback...")
            plate_text = ocr_region(img_cv)
            print(f"[detect-plate] Full image OCR → {plate_text}")

        if plate_text:
            return {"success": True, "plateNumber": plate_text}

        return {
            "success": False,
            "error": "Could not detect a valid Indian number plate. "
                     "Make sure the plate is clearly visible and well-lit."
        }

    except Exception as e:
        import traceback
        traceback.print_exc()
        return {"success": False, "error": f"Scanning error: {str(e)}"}
