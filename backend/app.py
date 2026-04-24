from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

@app.route("/")
def home():
    return "Fraud Detection API Running"


@app.route("/predict", methods=["POST", "GET"])
def predict():
    try:
        data = request.json
        base = data.get("features", [])

        amount = float(base[0])
        time = float(base[1])
        location = float(base[2])
        merchant = float(base[3])
        avg = float(base[4])

        # ---------------- SIMPLE LOGIC ----------------
        if amount > 20000:
            prob = 85
        elif amount > 5000:
            prob = 55
        else:
            prob = 20

        # ---------------- EAI REASONS ----------------
        reasons = []

        if amount > 20000:
            reasons.append("High transaction amount")

        if amount > avg * 2:
            reasons.append("Spending much higher than average")

        if location > 0.7:
            reasons.append("High-risk location")

        if merchant > 0.7:
            reasons.append("Suspicious merchant type")

        if not reasons:
            reasons.append("Normal transaction pattern")

        # ---------------- RESPONSE ----------------
        return jsonify({
            "probability": prob,
            "risk": "HIGH" if prob > 70 else "MEDIUM" if prob > 40 else "LOW",
            "alert": "BLOCKED" if prob > 70 else "REVIEW" if prob > 40 else "SAFE",
            "reasons": reasons
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True, host="127.0.0.1", port=5000)