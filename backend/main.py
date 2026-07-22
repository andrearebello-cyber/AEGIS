from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import uvicorn

from database import get_db
from models import SystemLog
from anomaly_detector import detect_anomalies

app = FastAPI(title="Cyber Resilience Behavioral Anomaly Detection API")

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For prototype purposes allow all origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/logs")
def get_logs(db: Session = Depends(get_db)):
    try:
        # Query logs ordered by latest timestamp first
        db_logs = db.query(SystemLog).order_by(SystemLog.timestamp.desc()).all()
        
        # Serialize to dict list
        logs_list = []
        for log in db_logs:
            logs_list.append({
                "id": log.id,
                "timestamp": log.timestamp.isoformat(),
                "user_id": log.user_id,
                "endpoint_ip": log.endpoint_ip,
                "data_transfer_mb": log.data_transfer_mb,
                "action_status": log.action_status
            })
        
        # Run anomaly detection engine
        flagged_logs = detect_anomalies(logs_list)
        return flagged_logs
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing logs: {str(e)}")

# Add a basic health endpoint
@app.get("/api/health")
def health():
    return {"status": "healthy"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
