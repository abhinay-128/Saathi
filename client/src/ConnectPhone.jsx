import { useState } from "react";
const API = import.meta.env.VITE_API_URL;

function ConnectPhone({ elders }) {
  const [selected, setSelected] = useState([]);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const toggle = (id) => {
    setCode("");
    setError("");
    setSelected(
      selected.includes(id)
        ? selected.filter((x) => x !== id)
        : [...selected, id]
    );
  };

  const getCode = async () => {
    setCode("");
    setError("");
    try {
      const res = await fetch(`${API}/api/link/code`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
        body: JSON.stringify({ elderIds: selected }),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error);
      setCode(data.code);
    } catch {
      setError("Server not reachable");
    }
  };
  
    const disconnect = async () => {
    if (!window.confirm("Disconnect all phones linked to the selected elder(s)?")) return;
    setCode("");
    setError("");
    try {
      for (const elderId of selected) {
        const res = await fetch(`${API}/api/link/disconnect`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + localStorage.getItem("token"),
          },
          body: JSON.stringify({ elderId }),
        });
        const data = await res.json();
        if (!res.ok) return setError(data.error);
      }
      setError("Phones disconnected"); // same line shows messages
    } catch {
      setError("Server not reachable");
    }
  };

  const removeElders = async () => {
    if (!window.confirm("Permanently delete the ticked elder(s) and all their data?")) return;
    setError("");
    try {
      for (const elderId of selected) {
        const res = await fetch(`${API}/api/elders/${elderId}`, {
          method: "DELETE",
          headers: { Authorization: "Bearer " + localStorage.getItem("token") },
        });
        const data = await res.json();
        if (!res.ok) return setError(data.error);
      }
      window.location.reload(); // reload the elder list
    } catch {
      setError("Server not reachable");
    }
  };

  return (
    <div className="card">
      <h2>Connect elder's phone</h2>
      {elders.map((e) => (
        <label key={e._id}>
          <input
            type="checkbox"
            checked={selected.includes(e._id)}
            onChange={() => toggle(e._id)}
          />
          {e.name}
        </label>
      ))}
      <button onClick={getCode} disabled={selected.length === 0}>
        Get code
      </button>
      <button onClick={disconnect} disabled={selected.length === 0}>
       Disconnect phones
      </button>
      <button className="missed" onClick={removeElders} disabled={selected.length === 0}>
       Remove elder
     </button>
      {code && <p>Code: <strong>{code}</strong> (valid for 10 minutes)</p>}
      <p>{error}</p>
    </div>
  );
}

export default ConnectPhone;