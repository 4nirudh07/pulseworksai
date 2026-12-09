import jwt from "jsonwebtoken";

const requireAuth = (req, res, next) => {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith("Bearer ")) {
    return res.status(401).json({ message: "login required." });
  }

  const token = authorization.slice("Bearer ".length).trim();
  if (!token || token.split(".").length !== 3) {
    return res.status(401).json({ message: "Invalid authentication token. Please log in again." });
  }

  try {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      return res.status(503).json({ message: "Authentication is not configured." });
    }

    const payload = jwt.verify(token, jwtSecret);
    if (typeof payload === "string" || !payload.sub) {
      return res.status(401).json({ message: "Invalid authentication token. Please log in again." });
    }

    req.user = {
      userId: payload.sub,
      role: payload.role,
    };
    return next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Token expired. Please log in again to get a new token." });
    }
    if (err.name === "JsonWebTokenError") {
      return res.status(401).json({ message: "Invalid authentication token. Please log in again." });
    }

    console.error("Authentication failed:", err);
    return res.status(500).json({ message: "Unable to authenticate this request." });
  }
};

export default requireAuth;
