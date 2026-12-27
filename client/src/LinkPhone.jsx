import { useState } from "react";
const API = import.meta.env.VITE_API_URL;

function LinkPhone({ onLinked }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const connect = async () => {
    try {
      const res = await fetch(`${API}/api/link/redeem`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim() }),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error);
      localStorage.setItem("token", data.token);   // elder token
      localStorage.setItem("role", "elder");       // remember this is an elder phone
      onLinked();
    } catch {
      setError("Server not reachable");
    }
  };

  return (
    <div className="card">
      <h2>Elder's phone</h2>
      <input inputMode="numeric" 
      maxLength={6} 
      placeholder="6-digit code"
      value={code} 
      onChange={(e) => setCode(e.target.value)} 
      />
      <button onClick={connect}>Connect</button>
      <p>{error}</p>
    </div>
  );
}
export default LinkPhone;