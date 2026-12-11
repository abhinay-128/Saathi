import {useState,useEffect} from "react";

function Dashboard(){
    const [info, setInfo]= useState(null);

    useEffect(() => {
        fetch("http://localhost:5000/api/status/6af842e6ac7123d0d5f5ed41",{
          headers: { Authorization: "Bearer " + localStorage.getItem("token") },
        })  
        .then((res)=> res.json())
        .then((data)=> setInfo(data));
    }, []);
    if(!info) {
        return <p>Loading...</p>
    }
    return (
        <div>
            <h2>Dadi's status</h2>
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