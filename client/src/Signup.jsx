import { useState } from "react";
function Signup(){
    const [name ,setName]= useState(""); 
    const [email, setEmail]= useState("");
    const [password, setPassword]= useState("");
    const [message,setMessage]= useState("");

    const handleSignup = async ()=> {
        try {
            const res = await fetch("http://localhost:5000/api/auth/signup",{
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
        });
        const data = await res.json();
        if (res.ok) {
            setMessage("Account created .ypu can log in now.");
        }
        else {
            setMessage(data.error);
        }
        } catch {
            setMessage("Server not reachable");
        }
    };

        return (
            <div className="card">
                <h2>create account</h2>
                <input
                placeholder="Your name"
                value={name}
                onChange={(e)=>setName(e.target.value)}
                />
              <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />     
            <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />   
            <button onClick={handleSignup}>Sign up</button>
      <p>{message}</p>
            </div>
        );
    
}
export default Signup;