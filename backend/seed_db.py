import datetime
import random
from database import engine, SessionLocal, Base
from models import SystemLog

def generate_mock_data():
    logs = []
    base_time = datetime.datetime.now() - datetime.timedelta(days=7)
    
    # Generate 142 normal logs (95%)
    for _ in range(142):
        delta_seconds = random.randint(0, 7 * 24 * 3600)
        timestamp = base_time + datetime.timedelta(seconds=delta_seconds)
        # Normal operations are mostly during business hours (8 AM - 6 PM)
        hour = random.choice([random.randint(8, 17)] * 9 + [random.randint(0, 23)])
        timestamp = timestamp.replace(hour=hour, minute=random.randint(0, 59), second=random.randint(0, 59))
        
        user_id = f"user_{random.randint(100, 150)}"
        endpoint_ip = f"192.168.1.{random.randint(10, 250)}"
        data_transfer_mb = round(random.uniform(1.5, 48.0), 2)
        action_status = random.choice(["SUCCESS"] * 19 + ["FAILED"])
        
        logs.append({
            "timestamp": timestamp,
            "user_id": user_id,
            "endpoint_ip": endpoint_ip,
            "data_transfer_mb": data_transfer_mb,
            "action_status": action_status
        })

    # Generate 8 anomalous logs (5%)
    # Anomalies include huge data spikes, off-hours transfers, and high volume blocks
    anomaly_types = [
        # Type 1: Massive mid-day data exfiltration spike
        lambda t: {
            "timestamp": t.replace(hour=random.randint(9, 17)),
            "user_id": f"user_{random.randint(100, 150)}",
            "endpoint_ip": f"192.168.1.{random.randint(10, 250)}",
            "data_transfer_mb": round(random.uniform(5000.0, 18000.0), 2),
            "action_status": "SUCCESS"
        },
        # Type 2: Late night transfer on a different subnet
        lambda t: {
            "timestamp": t.replace(hour=random.randint(1, 4)),
            "user_id": f"user_ext_{random.randint(900, 990)}",
            "endpoint_ip": f"10.0.99.{random.randint(2, 20)}",
            "data_transfer_mb": round(random.uniform(2500.0, 9000.0), 2),
            "action_status": "SUCCESS"
        },
        # Type 3: Large data volume blocked
        lambda t: {
            "timestamp": t.replace(hour=random.randint(8, 17)),
            "user_id": "admin_backup",
            "endpoint_ip": "192.168.1.99",
            "data_transfer_mb": round(random.uniform(12000.0, 22000.0), 2),
            "action_status": "BLOCKED"
        }
    ]
    
    for _ in range(8):
        delta_seconds = random.randint(0, 7 * 24 * 3600)
        timestamp = base_time + datetime.timedelta(seconds=delta_seconds)
        anomaly_gen = random.choice(anomaly_types)
        logs.append(anomaly_gen(timestamp))
        
    return logs

def seed():
    print("Re-creating database tables...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        print("Generating mock system logs...")
        logs_data = generate_mock_data()
        
        # Shuffle to mix normal and anomalies randomly
        random.shuffle(logs_data)
        
        for data in logs_data:
            log_entry = SystemLog(
                timestamp=data["timestamp"],
                user_id=data["user_id"],
                endpoint_ip=data["endpoint_ip"],
                data_transfer_mb=data["data_transfer_mb"],
                action_status=data["action_status"]
            )
            db.add(log_entry)
            
        db.commit()
        print(f"Successfully seeded {len(logs_data)} logs (95% normal, 5% anomalies).")
    except Exception as e:
        db.rollback()
        print(f"Seeding failed: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed()
