const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { rateLimit } = require("express-rate-limit");
const User = require("../models/User");

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Max 10 failed attempts per 15 minutes
  skipSuccessfulRequests: true, // Correct logins are not counted
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many wrong login attempts. Please wait 15 minutes and try again." },
});

const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // Max 5 signup attempts per hour
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many signup attempts. Please wait an hour and try again." },
});

router.post("/signup", signupLimiter, async (req, res) => {
  try {
    const { name, email, password } = req.body;
if (!name || !email || !password) {
  return res.status(400).json({ error: "Please enter name, email and password" });
}
if (typeof password !== "string" || password.length < 8) {
  return res.status(400).json({ error: "Password must be at least 8 characters" });
}
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ error: "Email already registered" });
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed });

    res.status(201).json({ id: user._id, name: user.name, email: user.email });    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


router.post("/login", loginLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
       return res.status(400).json({ error: "Please enter email and password" });
     }
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.json({ token, user: { id: user._id, name: user.name, email: user.email } });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
module.exports = router;