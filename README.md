# 🚗 Smart Parking System

A modern web-based Smart Parking System developed using **React.js, TypeScript, FastAPI, and MySQL**. The system enables users to search for parking locations, view real-time slot availability, book parking spaces online, and automatically detect vehicle numbers using ANPR (Automatic Number Plate Recognition).

---

## 📌 Features

### User Features
- User Registration & Login
- Search Parking Locations
- Real-Time Slot Availability
- Online Parking Slot Booking
- View Booking Details
- Automatic Number Plate Recognition (ANPR)

### Admin Features
- Admin Login
- Manage Parking Locations
- Manage Parking Slots
- Monitor Booking Records
- Update Slot Availability

### ANPR Features
- Upload Vehicle Number Plate Image
- OpenCV-based Number Plate Detection
- OCR-based Text Extraction
- Automatic Vehicle Number Storage

---

## 🛠️ Tech Stack

### Frontend
- React.js
- TypeScript
- Vite
- Tailwind CSS

### Backend
- FastAPI
- Python

### Database
- MySQL

### Image Processing
- OpenCV
- OCR (EasyOCR/Tesseract)

---

## 📂 Project Architecture

```
Frontend (React + TypeScript)
          ↓
      REST APIs
          ↓
Backend (FastAPI)
          ↓
       MySQL
          ↓
 OpenCV + OCR (ANPR)
```

---

## 🔄 System Workflow

1. User registers or logs in.
2. User searches for a parking location.
3. System displays available parking slots.
4. User uploads vehicle number plate image.
5. OpenCV detects the number plate region.
6. OCR extracts the vehicle number.
7. User books a parking slot.
8. Booking details are stored in MySQL.
9. Slot availability is updated automatically.
10. User receives booking confirmation.

---

## 🗄️ Database Modules

- Users
- Admin
- Parking Locations
- Parking Slots
- Bookings

---

## 🚀 Installation

### Clone Repository

```bash
git clone https://github.com/yourusername/smart-parking-system.git
cd smart-parking-system
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### Backend Setup

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

### Database Setup

1. Create a MySQL database.
2. Import the provided SQL file.
3. Update database credentials in the backend configuration.

---

## 📷 ANPR Module

The Automatic Number Plate Recognition (ANPR) module works as follows:

- User uploads a vehicle image.
- OpenCV detects the number plate area.
- OCR extracts the vehicle registration number.
- Vehicle number is stored automatically with booking details.

---

## 🎯 Objectives

- Reduce parking search time
- Improve parking management efficiency
- Provide real-time parking information
- Automate vehicle identification
- Reduce manual errors

---

## 🔮 Future Enhancements

- Mobile Application
- IoT-Based Parking Sensors
- GPS Navigation Integration
- Online Payment Gateway
- AI-Based Parking Prediction
- Automated Gate Control

---

## 👨‍💻 Developer

**Deepak John Tom**

- MCA Student – Acharya Institute of Graduate Studies
- Frontend Developer & Designer

### Portfolio
https://deepakjohntom.github.io/my-portfolio.github.io/

### LinkedIn
https://linkedin.com/in/deepak-john-tom-64255829b

### GitHub
https://github.com/Deepakjohntom

---

## 📄 License

This project is developed for educational and academic purposes.

