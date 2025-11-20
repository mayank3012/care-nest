from fastapi import FastAPI
from pydantic import BaseModel
import numpy as np
import tensorflow as tf
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# CORS Fix
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins OR replace with ["http://localhost:3000"]
    allow_credentials=True,
    allow_methods=["*"],  # IMPORTANT
    allow_headers=["*"],  # IMPORTANT
)


# Load the trained model
model = tf.keras.models.load_model("cognitive_model.h5")

class RiskInput(BaseModel):
    avg_game_score: float
    missed_reminders: int
    avg_sleep_hours: float
    mood_score: float   # 1–5 (1 = bad mood, 5 = good mood)

@app.post("/predict")
def predict_risk(data: RiskInput):
    # Convert input to numpy array
    input_data = np.array([[    
        data.avg_game_score,
        data.missed_reminders,
        data.avg_sleep_hours,
        data.mood_score
    ]])

    print("Input data:", input_data)

    # Get model prediction
    pred = model.predict(input_data)[0][0]
    print("Raw model prediction:", pred)

    # Interpret prediction
    if pred < 0.4:
        risk = "Low"
    elif pred < 0.7:
        risk = "Medium"
    else:
        risk = "High"

    return {
        "risk_score": float(pred),
        "risk_level": risk
    }
