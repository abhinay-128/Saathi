import { useState } from "react";
const API = import.meta.env.VITE_API_URL;

function AddElder({ onAdded })  {
    const [name, setName] = useState("");
    const [age,  setAge] = useState("");
    const [language, setLanguage] = useState("hi");
    const [telegramChatId, setTelegramChatId] = useState("");
    const [message, setMessage] = useState("");
  const handleAdd = async () => {
    try {
      const res = await fetch(`${API}/api/elders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
        body: JSON.stringify({ name,
            age: age ? Number(age) : undefined,
            language ,
            telegramChatId: telegramChatId.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage("Elder added");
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
          <h2>Add your elder</h2>
          <input 
            placeholder ="Elder's name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <input
            type="number"
            placeholder="Age"
            value={age}
            onChange={(e) => setAge(e.target.value)}
          />
         <select value={language} onChange={(e) => setLanguage(e.target.value)}>
                    <option value="hi">Hindi</option>
        <option value="bn">Bengali</option>
        <option value="en">English</option>
      </select>
<p>
  1. The person who should get alerts opens{" "}
  <a href="https://t.me/saathi_alerts_abhinay_bot" target="_blank" rel="noreferrer">
    our Telegram bot
  </a>{" "}
  and presses Start.
  <br />
  2. To find their chat ID, they message{" "}
  <a href="https://t.me/userinfobot" target="_blank" rel="noreferrer">
    @userinfobot
  </a>
  .
  <br />
  3. Paste that number below.
</p>
    <input
  placeholder="Telegram chat ID"
  value={telegramChatId}
  onChange={(e) => setTelegramChatId(e.target.value)}
    />     
            <button onClick={handleAdd}>Add elder</button>
      <p>{message}</p>
       </div>

    );
}

export default AddElder;