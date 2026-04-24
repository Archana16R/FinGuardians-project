import React, { useState } from "react";
import { Line, Bar, Pie } from "react-chartjs-2";
import { BarElement, ArcElement } from "chart.js";
import "./App.css";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [showHome, setShowHome] = useState(true);
  const [form, setForm] = useState({
    amount: "",
    time: "",
    locationRisk: "",
    merchantType: "",
    avgSpend: ""
  });

  const [result, setResult] = useState(null);
  const [page, setPage] = useState("dashboard");
  const [history, setHistory] = useState([]);

  const stats = {
    total: history.length,
    fraud: history.filter(t => t.risk === "HIGH").length,
    safe: history.filter(t => t.risk === "LOW").length
  };

  const login = () => {
    if (user === "admin" && pass === "1234") {
      setLoggedIn(true);
    } else {
      alert("Invalid login");
    }
  };

  const predict = async () => {
    try {
      const features = [
        form.amount,
        form.time,
        form.locationRisk,
        form.merchantType,
        form.avgSpend
      ].map(Number);

      const res = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ features })
      });

      const data = await res.json();
      setResult(data);

      // ✅ SAVE USER TRANSACTION
      setHistory(prev => [
        {
          amount: form.amount,
          risk: data.risk,
          status: data.alert,
          probability: Number(data.probability),
          time: new Date().toLocaleTimeString()
        },
        ...prev
      ]);

    } catch (err) {
      alert("⚠ Backend not reachable");
    }
  };
  if (showHome) {
  return (
    <div className="home-container">

      <h1 className="home-title">🛡 FinGuardians</h1>

      <p className="home-subtitle">
        AI-Powered Fraud Detection & Risk Intelligence System
      </p>

      <button
        className="home-btn"
        onClick={() => setShowHome(false)}
      >
         Get Started
      </button>

    </div>
  );
}
  // ---------------- LOGIN ----------------
  if (!loggedIn) {
  return (
    <div className="login-container">
      <div className="login-box">

        <h2 className="login-title">🔐 FinGuardians</h2>

        <input
          className="login-input"
          placeholder="Username"
          onChange={(e) => setUser(e.target.value)}
        />

        <input
          className="login-input"
          type="password"
          placeholder="Password"
          onChange={(e) => setPass(e.target.value)}
        />

        <button className="login-btn" onClick={login}>
          Login
        </button>

      </div>
    </div>
  );
}

  // ---------------- MAIN ----------------
  return (
    <div className="dashboard">

      {/* SIDEBAR */}
      <div className="sidebar">
        <h2>🛡 FinGuardians</h2>

        <p onClick={() => setPage("dashboard")}>📊 Dashboard</p>
        <p onClick={() => setPage("analytics")}>📈 Analytics</p>
        <p onClick={() => setPage("transactions")}>💳 Transactions</p>
        <p onClick={() => setPage("settings")}>⚙ Settings</p>
      </div>

      {/* MAIN CONTENT */}
      <div className="main">

        {/* DASHBOARD */}
        {page === "dashboard" && (
          <>
            {/* STATS */}
            <div className="stats">
              <div className="card">Total: {stats.total}</div>
              <div className="card">Fraud: {stats.fraud}</div>
              <div className="card">Safe: {stats.safe}</div>
            </div>

            {/* INPUT PANEL */}
            <div className="panel">
              <h3>Fraud Prediction Engine</h3>

              <input placeholder="Amount"
                onChange={(e) => setForm({ ...form, amount: e.target.value })} />

              <input placeholder="Time"
                onChange={(e) => setForm({ ...form, time: e.target.value })} />

              <input placeholder="Location Risk"
                onChange={(e) => setForm({ ...form, locationRisk: e.target.value })} />

              <input placeholder="Merchant Type"
                onChange={(e) => setForm({ ...form, merchantType: e.target.value })} />

              <input placeholder="Avg Spend"
                onChange={(e) => setForm({ ...form, avgSpend: e.target.value })} />

              <br />

              <button onClick={predict}>Predict Fraud</button>
            </div>

            {/* RESULT */}
            {result && (
  <div className="card">
    <h2 className={
      result.risk === "HIGH"
        ? "high"
        : result.risk === "MEDIUM"
        ? "medium"
        : "low"
    }>
      ⚠ {result.risk} RISK
    </h2>

    <h3>📊 Probability: {result.probability}%</h3>

    <h3>
      🚨 Alert:
      <span style={{
        marginLeft: 10,
        color:
          result.alert === "BLOCKED" ? "#ef4444" :
          result.alert === "REVIEW" ? "#f59e0b" : "#22c55e"
      }}>
        {result.alert}
      </span>
    </h3>
  </div>
)}

            {/* EAI */}
            {result?.reasons && (
              <div className="card">
                <h3>🧠 Why flagged</h3>
                <ul>
                  {result.reasons.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* GRAPH */}
            {history.length > 0 && (
              <div className="graph">
                <h3>📊 Fraud Trend</h3>
                <Line
                  data={{
                    labels: history.map((t, i) => `Tx ${i + 1}`),
                    datasets: [
                      {
                        label: "Risk Probability",
                        data: history.map(t => t.probability),
                        borderColor: "#38bdf8",
                        backgroundColor: "rgba(56,189,248,0.2)",
                        tension: 0.4
                      }
                    ]
                  }}
                />
              </div>
            )}
          </>
        )}

        {/* TRANSACTIONS */}
        {page === "transactions" && (
          <div className="card">
            <h2>💳 Transactions</h2>

            <table className="table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Risk</th>
                </tr>
              </thead>

              <tbody>
                {history.map((t, i) => (
                  <tr key={i}>
                    <td>{t.time}</td>
                    <td>₹{t.amount}</td>
                    <td style={{
                      color:
                        t.status === "BLOCKED" ? "red" :
                        t.status === "REVIEW" ? "orange" : "green"
                    }}>
                      {t.status}
                    </td>
                    <td>{t.risk}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {history.length === 0 && <p>No transactions yet</p>}
          </div>
        )}

        {/* ANALYTICS */}
        {page === "analytics" && (
  <div className="card">
    <h2>📊 Analytics Dashboard</h2>

    {history.length === 0 ? (
      <p>No data available. Add transactions first.</p>
    ) : (
      <>
        {/* PIE CHART */}
        <div style={{ width: "40%", margin: "auto" }}>
          <h3>Fraud Distribution</h3>
          <Pie
            data={{
              labels: ["LOW", "MEDIUM", "HIGH"],
              datasets: [
                {
                  data: [
                    history.filter(t => t.risk === "LOW").length,
                    history.filter(t => t.risk === "MEDIUM").length,
                    history.filter(t => t.risk === "HIGH").length
                  ],
                  backgroundColor: ["#22c55e", "#f59e0b", "#ef4444"]
                }
              ]
            }}
          />
        </div>

        {/* BAR CHART */}
        <div style={{ width: "60%", margin: "auto", marginTop: 40 }}>
          <h3>Transaction Count</h3>
          <Bar
            data={{
              labels: ["LOW", "MEDIUM", "HIGH"],
              datasets: [
                {
                  label: "Transactions",
                  data: [
                    history.filter(t => t.risk === "LOW").length,
                    history.filter(t => t.risk === "MEDIUM").length,
                    history.filter(t => t.risk === "HIGH").length
                  ],
                  backgroundColor: ["#22c55e", "#f59e0b", "#ef4444"]
                }
              ]
            }}
          />
        </div>

        {/* LINE CHART */}
        <div style={{ width: "60%", margin: "auto", marginTop: 40 }}>
          <h3>Risk Trend</h3>
          <Line
            data={{
              labels: history.map((t, i) => `Tx ${i + 1}`),
              datasets: [
                {
                  label: "Risk %",
                  data: history.map(t => t.probability),
                  borderColor: "#38bdf8",
                  backgroundColor: "rgba(56,189,248,0.2)",
                  tension: 0.4
                }
              ]
            }}
          />
        </div>
      </>
    )}
  </div>
)}

        {/* SETTINGS */}
        {page === "settings" && (
  <div className="card">
    <h2>⚙ Settings</h2>

    <p>🌙 Dark Mode: ON/OFF (demo)</p>
    <p>🔔 Notifications: ON/OFF (demo)</p>

    <button onClick={() => setHistory([])}>
      🗑 Clear Transactions
    </button>

    <br /><br />

    <button onClick={() => setLoggedIn(false)}>
      🚪 Logout
    </button>

  </div>
)}

      </div>
    </div>
  );
}

export default App;