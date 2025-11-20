from fastapi import FastAPI
from pydantic import BaseModel
import numpy as np
import tensorflow as tf
from tensorflow import keras
import joblib
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="CareNest Cognitive Risk Predictor",
    description="AI microservice to predict cognitive decline risk using user activity data.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_PATH = "cognitive_model.h5"
SCALER_PATH = "scaler.joblib"

print("Loading model...")
model = keras.models.load_model(MODEL_PATH)

print("Loading scaler...")
scaler = joblib.load(SCALER_PATH)

class PredictionInput(BaseModel):
    GameScore: float
    MoodScore: float
    MissedReminders: float
    SleepHours: float

RISK_MAP = {
    0: "Low",
    1: "Medium",
    2: "High"
}

@app.post("/predict")
def predict_risk(data: PredictionInput):
    # Convert to array
    features = np.array([[ 
        data.GameScore,
        data.MoodScore,
        data.MissedReminders,
        data.SleepHours
    ]])

    scaled = scaler.transform(features)

    probs = model.predict(scaled)[0]
    class_id = int(np.argmax(probs))
    risk = RISK_MAP[class_id]
    print(f"Predicted Risk: {risk} with confidence {probs}")
    return {
        "risk": risk,
        "risk_code": class_id,
        "confidence_scores": {
            "Low": float(probs[0]),
            "Medium": float(probs[1]),
            "High": float(probs[2])
        }
    }

@app.get("/")
def health():
    return {"status": "CareNest ML API Running"}
