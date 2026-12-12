import {useState,useEffect} from "react";

function Dashboard({ elderId,elderName  }) {
    const [info, setInfo]= useState(null);

    useEffect(() => {
        fetch("http://localhost:5000/api/status/" + elderId,{
          headers: { Authorization: "Bearer " + localStorage.getItem("token") },
        })  
        .then((res)=> res.json())
        .then((data)=> setInfo(data));
    }, []);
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
        </div>
    );
}

export default Dashboard;