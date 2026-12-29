// const jwt= require("jsonwebtoken");


// function requireAuth(req,res,next) {
//     const header = req.headers.authorization;

//     if(!header){
//         return res.status(401).json({error:"Login requred"});
//     }
//       const token = header.split(" ")[1];

//   try {
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     req.userId = decoded.id;
//     next();
//   } catch (error) {
//     res.status(401).json({ error: "Invalid or expired token" });
//   }
// }

// module.exports = requireAuth;
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Elder = require("../models/Elder");

// the only things an elder phone may do
const ELDER_ALLOWED = [
  "GET /api/elders",
  "GET /api/medicines",
  "POST /api/checkins",
  "POST /api/doselogs",
];

async function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header) {
    return res.status(401).json({ error: "Login required" });
  }

  let decoded;
  try {
    decoded = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }

  try {
    if (decoded.role === "elder") {
      const path = (req.baseUrl + req.path).replace(/\/$/, "");
      if (!ELDER_ALLOWED.includes(`${req.method} ${path}`)) {
        return res.status(403).json({ error: "Not allowed on an elder's phone" });
      }
      req.role = "elder";
      // elders disconnected after this token was issued
const revoked = await Elder.find({
  _id: { $in: decoded.elderIds },
  phoneRevokedAt: { $gte: new Date(decoded.iat * 1000) },
}).distinct("_id");
const revokedIds = revoked.map(String);
req.elderIds = decoded.elderIds.filter((id) => !revokedIds.includes(id));
if (req.elderIds.length === 0) {
  return res.status(401).json({ error: "This phone was disconnected" });
}
    } else {
      req.userId = decoded.id;
      const user = await User.findById(decoded.id);
      if (!user) return res.status(401).json({ error: "Account not found" });
      req.elderIds = user.elders.map(String);
    }
    next();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = requireAuth;