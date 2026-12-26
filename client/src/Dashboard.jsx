import {useState,useEffect} from "react";
const API = import.meta.env.VITE_API_URL;

function Dashboard({ elderId,elderName  }) {
    const [info, setInfo]= useState(null);

useEffect(() => {
    const loadStatus = () => {
      console.log("checking status");
      fetch(`${API}/api/status/${elderId}`, {
        headers: { Authorization: "Bearer " + localStorage.getItem("token") },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => data && setInfo(data))
        .catch(() => {});
    };

    loadStatus();
    const timer = setInterval(loadStatus, 30000);
    return () => clearInterval(timer);
  }, [elderId]);
    if(!info) {
        return <p>Loading...</p>
    }
    return (
        <div className="card">
            <h2>{elderName}'s status</h2>
                 <div
        style={{
          background: info.status,
          width: "120px",
          height: "120px",
          borderRadius: "50%",
          margin: "10px auto",
        }}
      ></div>
      <p>Status: {info.status}</p>
            <p>Missed doses today: {info.missedToday}</p>
            {info.alertFailedAt && (
        <p style={{ color: "red" }}>
          ⚠️ A Telegram alert failed at{" "}
          {new Date(info.alertFailedAt).toLocaleString("en-IN")}. Check the chat ID and call to confirm.
        </p>
      )}      
      <p>
  Today's feeling:{" "}
  {info.mood === "not well"
    ? "⚠️ Not well. Consider calling."
    : info.mood || "No check-in yet"}
</p>      
        </div>
    );
}

export default Dashboard;