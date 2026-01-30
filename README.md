# DermaAI - Skin Disease Classification System

A modern MERN-style application (React + Flask) for detecting skin diseases using Deep Learning.

## Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, Chart.js
- **Backend**: Flask, PyTorch, MongoDB, JWT Authentication
- **AI Model**: EfficientNet-B3 (PyTorch)

## Prerequisites

- Node.js (v16+)
- Python (v3.9+)
- MongoDB (Running locally on default port 27017)

## Setup Instructions

### 1. Database
Ensure MongoDB is running:
```bash
mongod
# OR check service status
```

### 2. Backend Setup
Navigate to the backend directory and install Python dependencies:
```bash
cd backend
pip install -r requirements.txt
```

Run the server:
```bash
python server.py
```
*Server runs on http://localhost:5000*

### 3. Frontend Setup
Navigate to the frontend directory and install Node dependencies:
```bash
cd frontend
npm install
```

Start the development server:
```bash
npm run dev
```
*Frontend runs on http://localhost:5173*

## Features
- **User Authentication**: Secure Login & Signup.
- **Dashboard**: Real-time statistics and charts of skin scans.
- **AI Analysis**: Upload skin images to get instant predictions (Acne, Psoriasis, Ringworm, Normal).
- **History**: Track past predictions.

## Project Structure
- `/backend`: Flask API server and AI model logic.
- `/frontend`: React application source code.
