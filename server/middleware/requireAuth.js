const jwt= require("jsonwebtoken");


function requireAuth(req,res,next) {
    const header = req.headers.authorization;

    if(!header){
        return res.status(401).json({error:"Login requred"});
    }
      const token = header.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (error) {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}

module.exports = requireAuth;