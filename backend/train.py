import pandas as pd
import joblib
import os

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from imblearn.over_sampling import SMOTE
from xgboost import XGBClassifier

print("🚀 Loading dataset...")

df = pd.read_csv("creditcard.csv")

X = df.drop("Class", axis=1)
y = df["Class"]

print("⚙️ Scaling data...")

scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

print("🔀 Splitting dataset...")

X_train, X_test, y_train, y_test = train_test_split(
    X_scaled,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

print("⚖️ Handling imbalance (SMOTE)...")

smote = SMOTE(random_state=42)
X_res, y_res = smote.fit_resample(X_train, y_train)

print("🤖 Training model...")

model = XGBClassifier(
    n_estimators=200,
    max_depth=6,
    learning_rate=0.1,
    scale_pos_weight=10,
    eval_metric="logloss",
    use_label_encoder=False
)

model.fit(X_res, y_res)

print("💾 Saving model...")

os.makedirs("model", exist_ok=True)

joblib.dump(model, "model/model.pkl")
joblib.dump(scaler, "model/scaler.pkl")

print("🎉 Training completed successfully!")