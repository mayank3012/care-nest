# ===============================================================
#  CareNest Cognitive Risk Prediction – Google Colab Clean Script
# ===============================================================

!pip install -q scikit-learn joblib

import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import classification_report, confusion_matrix
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers
import joblib
import matplotlib.pyplot as plt
import os

# ---------------------------
# Config
# ---------------------------
SEED = 42
np.random.seed(SEED)
tf.random.set_seed(SEED)

OUT_DIR = "models_output"
os.makedirs(OUT_DIR, exist_ok=True)

MODEL_PATH = f"{OUT_DIR}/cognitive_model.h5"
TFLITE_PATH = f"{OUT_DIR}/cognitive_model.tflite"
SCALER_PATH = f"{OUT_DIR}/scaler.joblib"

EPOCHS = 50
BATCH_SIZE = 16


# ---------------------------
# Synthetic Data Generator
# ---------------------------
def generate_synthetic_data(n=1500):
    game = np.random.randint(20, 100, n)
    mood = np.random.randint(1, 6, n)
    missed = np.random.poisson(lam=1.2, size=n)
    sleep = np.clip(np.random.normal(7.0, 1.2, n), 3, 10)

    df = pd.DataFrame({
        "GameScore": game,
        "MoodScore": mood,
        "MissedReminders": missed,
        "SleepHours": sleep
    })

    def risk_formula(r):
        g = r["GameScore"] / 100
        m = (r["MoodScore"] - 1) / 4
        sl = r["SleepHours"] / 8
        ms = min(r["MissedReminders"] / 5, 1)

        score = (0.45 * g + 0.25 * m + 0.15 * sl + 0.15 * (1 - ms))

        if score >= 0.65:
            return 0  # Low
        elif score >= 0.40:
            return 1  # Medium
        else:
            return 2  # High

    df["RiskLabel"] = df.apply(risk_formula, axis=1)
    return df


# ---------------------------
# Data Load
# ---------------------------
print("Generating data...")
df = generate_synthetic_data()
df.head()


# ---------------------------
# Train/Test split
# ---------------------------
X = df[["GameScore", "MoodScore", "MissedReminders", "SleepHours"]].values
y = df["RiskLabel"].values

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=SEED, stratify=y
)


# ---------------------------
# Scaling
# ---------------------------
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

joblib.dump(scaler, SCALER_PATH)
print("Scaler saved at:", SCALER_PATH)


# ---------------------------
# Build Model
# ---------------------------
def build_model():
    model = keras.Sequential([
        layers.Input(shape=(4,)),
        layers.Dense(16, activation="relu"),
        layers.Dropout(0.1),
        layers.Dense(12, activation="relu"),
        layers.Dense(3, activation="softmax")
    ])
    model.compile(
        optimizer=keras.optimizers.Adam(1e-3),
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"]
    )
    return model


model = build_model()
model.summary()


# ---------------------------
# Training
# ---------------------------
history = model.fit(
    X_train_scaled, y_train,
    validation_split=0.15,
    epochs=EPOCHS,
    batch_size=BATCH_SIZE,
    verbose=2
)

model.save(MODEL_PATH)
print("Model saved at:", MODEL_PATH)


# ---------------------------
# Evaluation
# ---------------------------
loss, acc = model.evaluate(X_test_scaled, y_test, verbose=0)
print(f"Accuracy: {acc*100:.2f}% | Loss: {loss:.4f}")

y_pred = np.argmax(model.predict(X_test_scaled), axis=1)
print("\nClassification Report:")
print(classification_report(y_test, y_pred, target_names=["Low", "Medium", "High"]))

print("Confusion Matrix:")
print(confusion_matrix(y_test, y_pred))
# ------------------------------------
# Export CSV of test predictions
# ------------------------------------
output_df = pd.DataFrame({
    "GameScore": X_test[:, 0],
    "MoodScore": X_test[:, 1],
    "MissedReminders": X_test[:, 2],
    "SleepHours": X_test[:, 3],
    "ActualRisk": y_test,
    "PredictedRisk": y_pred
})

csv_path = f"{OUT_DIR}/prediction_results.csv"
output_df.to_csv(csv_path, index=False)
print("Prediction CSV saved at:", csv_path)


# ---------------------------
# Training Curve
# ---------------------------
plt.figure(figsize=(8, 5))
plt.plot(history.history["loss"], label="Train Loss")
plt.plot(history.history["val_loss"], label="Val Loss")
plt.legend()
plt.title("Training Loss Curve")
plt.savefig(f"{OUT_DIR}/loss_plot.png")
plt.show()


# ---------------------------
# Convert to TFLite
# ---------------------------
print("Converting to TFLite...")
converter = tf.lite.TFLiteConverter.from_keras_model(model)
tflite_model = converter.convert()

with open(TFLITE_PATH, "wb") as f:
    f.write(tflite_model)

print("TFLite model saved at:", TFLITE_PATH)
print("\nDONE.")
