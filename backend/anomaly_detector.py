import pandas as pd
from sklearn.ensemble import IsolationForest
from typing import List, Dict, Any

def detect_anomalies(logs: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Fits an Isolation Forest model on the 'data_transfer_mb' of system logs
    and dynamically flags anomalous rows.
    """
    if len(logs) < 10:
        # Fallback if there are too few logs to train a robust Isolation Forest
        # We'll flag logs with data_transfer_mb > 1000 as anomalies
        for log in logs:
            log["is_anomaly"] = float(log["data_transfer_mb"]) > 1000.0
        return logs

    # Convert list of dicts to pandas DataFrame
    df = pd.DataFrame(logs)
    
    # Train Isolation Forest on data_transfer_mb
    # Contamination set to 0.05 since we know approximately 5% of data is anomalous
    clf = IsolationForest(contamination=0.05, random_state=42)
    
    # Reshape values into 2D array
    X = df[["data_transfer_mb"]].values
    
    # Predict: 1 for inlier, -1 for outlier/anomaly
    predictions = clf.fit_predict(X)
    
    # Add anomaly flag to logs
    for idx, pred in enumerate(predictions):
        logs[idx]["is_anomaly"] = bool(pred == -1)
        
    return logs
