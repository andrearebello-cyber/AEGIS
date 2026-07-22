# Cyber Resilience Behavioral Anomaly Detection System (Aegis)

This is a prototype Cyber Resilience platform built using **Python (FastAPI, scikit-learn, pandas)**, **SQLite**, and **React (Vite, Tailwind CSS, Lucide)**. It simulates and detects behavioral anomalies (e.g. massive data transfers) using an Isolation Forest machine learning model.

## Prerequisites

- **Node.js** (v18+)
- **Python** (3.11+)

---

## 1. Backend Setup & Database Seeding

Open a terminal at the project root (`e:\repos\ET_2.0`) and run:

```powershell
# Navigate to the backend directory
cd backend

# Create the virtual environment (if not already created)
python -m venv venv

# Activate the virtual environment
.\venv\Scripts\Activate.ps1

# Install requirements
pip install -r requirements.txt

# Run the seeding script (generates 150 log entries with 5% anomalies)
python seed_db.py

# Start the FastAPI API Server (runs on http://localhost:8000)
python main.py
```

---

## 2. Frontend Setup & Run Dashboard

Open a second terminal at the project root (`e:\repos\ET_2.0`) and run:

```powershell
# Navigate to the frontend directory
cd frontend

# Install package dependencies (Vite, Tailwind v4, Lucide React)
npm install

# Start the Vite development server (runs on http://localhost:5173)
npm run dev
```

---

## 3. Verify Live Dashboard

1. Once the backend server is running on `http://localhost:8000` and the frontend server is running on `http://localhost:5173`, open your web browser.
2. Navigate to `http://localhost:5173`.
3. You will be greeted by the **Aegis Anomaly Monitor** "Mission Control" interface.
4. You should see a persistent warning alert banner, statistics panels detailing anomaly distribution, and the data table.
5. In the table, the anomalous entries (approximately 5% of the 150 seeded logs) are dynamically flagged using the **Isolation Forest model** and highlighted in **bright red** with a **CRITICAL RISK** badge.
