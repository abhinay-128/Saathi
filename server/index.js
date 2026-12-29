require("dotenv").config();
const requireAuth = require("./middleware/requireAuth");
const express=require("express");
const cors = require("cors");
const app=express();
app.set("trust proxy", 1);
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());
app.use("/api/elders", requireAuth ,require("./routes/elders"));
app.use("/api/medicines", requireAuth, require("./routes/medicines"));
app.use("/api/checkins", requireAuth, require("./routes/checkIns"));
app.use("/api/doselogs", requireAuth, require("./routes/doseLogs"));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/status",  requireAuth, require("./routes/status"));
app.use("/api/link", require("./routes/link"));
//require("./jobs/reminders");
//update port 
const mongoose = require("mongoose");
const PORT = process.env.PORT || 5000;
app.get("/", (req,res) => {
  res.send("Saathi server is running and updated");
});
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    if (process.env.DISABLE_JOBS !== "true") require("./jobs/reminders");
    app.listen(PORT, () => console.log("Server running on port " + PORT));
  })
  .catch((err) => {
    console.log("MongoDB error:", err.message);
    process.exit(1);
  });
  
