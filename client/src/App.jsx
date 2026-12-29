import { useState ,useEffect  } from "react";
import Login from "./Login";
import Signup from "./Signup";
import AddElder from "./AddElder";
import AddMedicine from "./AddMedicine";
import Dashboard from "./Dashboard";
import LinkPhone from "./LinkPhone";
import ConnectPhone from "./ConnectPhone";

const API = import.meta.env.VITE_API_URL;
function App(){
   const [heard, setHeard] = useState("");
     const [mood, setMood] = useState("");
       const [status, setStatus] = useState("");
       const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem("token"));
   const [isElder, setIsElder] = useState(localStorage.getItem("role") === "elder");    
     const [medicines, setMedicines] = useState([]);
   const [elders, setElders] = useState([]);
const [elderId, setElderId] = useState("");
const elder = elders.find((e) => e._id === elderId) || elders[0] || null;
   const [who, setWho] = useState("");

    const loadMedicines = () => {
    fetch(`${API}/api/medicines`, {
      headers: { Authorization: "Bearer " + localStorage.getItem("token") },
    })
      .then((res) => (res.status === 401 ? [] : res.json()))
      .then((data) => setMedicines(data));
  };

  useEffect(() => {
    if (loggedIn) loadMedicines();
  }, [loggedIn]);
  
   const loadElder = () => {
    fetch(`${API}/api/elders`, {
      headers: { Authorization: "Bearer " + localStorage.getItem("token") },
    })
      .then((res) => {
        if (res.status === 401) {
          localStorage.removeItem("token");
          setLoggedIn(false);
          return;
        }
        return res.json().then((data) => setElders(data));
      })
      .catch(() => setStatus("Server not reachable. Please refresh."));
  };

  useEffect(() => {
    if (loggedIn) loadElder();
  }, [loggedIn]);

    const langMap = { hi: "hi-IN", bn: "bn-IN", en: "en-IN" };
      const questions = {
    hi: "आज आप कैसा महसूस कर रहे हैं?",
    bn: "আজ আপনি কেমন বোধ করছেন?",
    en: "How are you feeling today ?",
  };
  const voiceLang = langMap[elder?.language] || "en-IN";
    const speak = () => {
       const utterance = new SpeechSynthesisUtterance(
      questions[elder?.language] || questions.en
    );
    utterance.lang = voiceLang;
    window.speechSynthesis.speak(utterance);
  };

  const listen = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setHeard("Speech recognition is not supported in this browser");
      return;
    }
      const recognition = new SpeechRecognition();
    recognition.lang = voiceLang;
    recognition.onresult = (event) => {
      setHeard(event.results[0][0].transcript);
    };

        recognition.onerror = (event) => {
      setHeard("Error: " + event.error);
    };
    recognition.start();
  };  

    const save = async () => {
    try {
       if (!elder) return;
      const res = await fetch(`${API}/api/checkins`, {
        method: "POST",
         headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
        body: JSON.stringify({
          elderId: elder._id,
          mood,
          note: heard,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus("Saved");
      } else {
        setStatus(data.error || "Could not save");
      }
    } catch {
      setStatus("Server not reachable");
    }
  };

  const logDose = async (medicine, doseStatus) => {
    try {
      const res = await fetch(`${API}/api/doselogs`, {
        method: "POST",
         headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
        body: JSON.stringify({
          elder: medicine.elder,
          medicine: medicine._id,
          status: doseStatus,
        }),
      });
      setStatus(res.ok ? "Dose saved" : "Could not save dose");
    } catch {
      setStatus("Server not reachable");
    }
  };

  const deleteMedicine = async (medicine) => {
  if (!window.confirm(`Delete ${medicine.name}?`)) return;
  try {
    const res = await fetch(`${API}/api/medicines/${medicine._id}`, {
      method: "DELETE",
      headers: { Authorization: "Bearer " + localStorage.getItem("token") },
    });
    if (res.ok) loadMedicines();
    else setStatus("Could not delete");
  } catch {
    setStatus("Server not reachable");
  }
};
   return(
        <div>
      <h1>Saathi</h1>
      {!loggedIn && !who && (
        <div className="card">
          <h2>Who is using this phone?</h2>
          <button onClick={() => setWho("family")}>Family member</button>
          <button onClick={() => setWho("elder")}>Elder</button>
        </div>
      )}

      {!loggedIn && who === "family" && (
        <>
          <Login onLogin={() => { localStorage.removeItem("role"); setIsElder(false); setLoggedIn(true); }} />
          <Signup />
        </>
      )}

      {!loggedIn && who === "elder" && (
        <LinkPhone onLinked={() => { setIsElder(true); setLoggedIn(true); }} />
      )}

      {!loggedIn && who && <button onClick={() => setWho("")}>Back</button>}
      {loggedIn && (
        <button
          onClick={() => {
             if (isElder && !window.confirm("Disconnect this phone? You will need a new code from family.")) return;
            localStorage.removeItem("token");
            localStorage.removeItem("role");
            setIsElder(false);
            setLoggedIn(false);
            setElders([]);
            setElderId("");
          }}
        >
          Logout
        </button>
      )}
      {elders.length > 1 && (
        <select
          value={elder._id}
          onChange={(e) => {
            setElderId(e.target.value);
            setMood("");
            setHeard("");
            setStatus("");
          }}
        >
          {elders.map((e) => (
            <option key={e._id} value={e._id}>{e.name}</option>
          ))}
        </select>
      )}
      {loggedIn && !isElder && <AddElder onAdded={loadElder} />}
      {loggedIn && !isElder && elders.length > 0 && <ConnectPhone elders={elders} />}
      {loggedIn && !isElder && elder && <Dashboard key={elder._id} elderId={elder._id} elderName={elder.name} />}
                {loggedIn && (
        <>
            <div className="card">
      <button onClick={speak}>Ask me</button>
      <button onClick={listen}>Answer</button>
       <p>{heard}</p>
      <div>
        <button className={mood === "good" ? "selected" : ""} onClick={() => setMood("good")}>Good</button>
        <button className={mood === "okay" ? "selected" : ""} onClick={() => setMood("okay")}>Okay</button>
        <button className={mood === "not well" ? "selected" : ""} onClick={() => setMood("not well")}>Not well</button>
      </div>
      <p>Mood: {mood}</p> 

      <button onClick={save}>Save check-in</button>
      <p>{status}</p> 
             </div>
      {elder && !isElder && <AddMedicine key={elder._id} elderId={elder._id} onAdded={loadMedicines} />}      
      <div className="card">
      <h2>Medicines</h2>
         {medicines.filter((m) => m.elder === elder?._id).map((m) => (
               <div key={m._id}>
          <p>{m.name} at {m.times.join(", ")}</p>

          <button className="taken" onClick={() => logDose(m, "taken")}>Taken</button>
          <button className="missed" onClick={() => logDose(m, "missed")}>Missed</button>
        {!isElder && <button onClick={() => deleteMedicine(m)}>Delete</button>}  
        </div>
      ))} 
      </div>
              </>
      )}

    <p style={{ fontSize: "14px", color: "#6b7280" }}>
  Saathi cannot handle emergencies, and reminders can sometimes fail.
  In an emergency, call 112.
  <br />
  साथी आपातकाल के लिए नहीं है। आपात स्थिति में 112 पर कॉल करें।
</p>  
    </div>
   );
}
export default App;