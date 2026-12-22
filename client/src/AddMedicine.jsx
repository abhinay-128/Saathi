import { useState } from "react";
const API = import.meta.env.VITE_API_URL;

function AddMedicine({ elderId, onAdded}) {
    const [name, setName]= useState("");
    const [times, setTimes] = useState("");
    const [message, setMessage] = useState("");


  const handleAdd = async () => {
    const list = times
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t !== "");

    const valid = list.every((t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t));
    if (!name || list.length === 0 || !valid) {
      setMessage("Enter a name and times like 08:00, 20:00");
      return;
    }

    try {
      const res = await fetch(`${API}/api/medicines`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
        body: JSON.stringify({ elder: elderId, name, times: list }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage("Medicine added");
        setName("");
        setTimes("");
        onAdded();
      } else {
        setMessage(data.error);
      }
    } catch {
      setMessage("Server not reachable");
    }
  };   

    return (
        <div className="card">
            <h2>Add a medicine</h2>
            <input 
           placeholder="Medicine name" 
           value ={name}
           onChange={(e) => setName(e.target.value)}
            />
            <input
            placeholder="Times, like 08:00 , 20:00"
            value = {times}
            onChange={(e)=> setTimes(e.target.value)}
            />
                 <button onClick={handleAdd}>Add medicine</button>
            <p>{message}</p>
        </div>
    );
}

export default AddMedicine;