import { useState ,useEffect  } from "react";
import Login from "./Login";
import Signup from "./Signup";
import AddElder from "./AddElder";
import AddMedicine from "./AddMedicine";
import Dashboard from "./Dashboard";
const API = import.meta.env.VITE_API_URL;
function App(){
   const [heard, setHeard] = useState("");
     const [mood, setMood] = useState("");
       const [status, setStatus] = useState("");
       const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem("token"));
     const [medicines, setMedicines] = useState([]);
    const [elder, setElder] = useState(null);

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
    }).then((res) => {
      if (res.status===401){
        localStorage.removeItem("token");
        setLoggedIn(false);
        return ;
      }
      res.json().then((data) => setElder(data[0] || null));
    });
  };

  useEffect(() => {
    if (loggedIn) loadElder();
  }, [loggedIn]);

    const langMap = { hi: "hi-IN", bn: "bn-IN", en: "en-IN" };
      const questions = {
    hi: "आज आप कैसा महसूस कर रहे हैं?",
    bn: "আজ আপনি কেমন বোধ করছেন?",
    en: "How are you feeling today?",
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

   return(
        <div>
      <h1>Saathi</h1>
                 {!loggedIn && <Login onLogin={() => setLoggedIn(true)} />}
                        {!loggedIn && <Signup />}
      {loggedIn && (
        <button
          onClick={() => {
            localStorage.removeItem("token");
            setLoggedIn(false);
            setElder(null);
          }}
        >
          Logout
        </button>
      )}
            {loggedIn && !elder && <AddElder onAdded={loadElder} />}
                        {loggedIn && elder && <Dashboard elderId={elder._id} elderName={elder.name} />}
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
      {elder && <AddMedicine elderId={elder._id} onAdded={loadMedicines} />}      
      <div className="card">
      <h2>Medicines</h2>
      {medicines.map((m) => (
               <div key={m._id}>
          <p>{m.name} at {m.times.join(", ")}</p>

          <button className="taken" onClick={() => logDose(m, "taken")}>Taken</button>
          <button className="missed" onClick={() => logDose(m, "missed")}>Missed</button>
        </div>
      ))} 
      </div>
              </>
      )}
    </div>
   );
}
export default App;