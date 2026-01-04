import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

// We need to add our decoded instructor data to the Express Request type
// This allows us to access req.instructor in our secure routes
export interface AuthRequest extends Request {
  instructor?: {
    instructorId: string;
    email: string;
  };
}

export const authMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers["authorization"];

  // The header should be in the format: "Bearer <token>"
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    // No token provided
    return res
      .status(401)
      .json({ message: "Access denied. No token provided." });
  }

  try {
    // Verify the token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "your_default_secret_key"
    ) as { instructorId: string; email: string; iat: number; exp: number };

    // Attach the decoded instructor payload to the request object
    req.instructor = decoded;

    // Pass control to the next function (e.g., our 'createTopic' controller)
    next();
  } catch (error) {
    // Token is invalid
    res.status(400).json({ message: "Invalid token." });
  }
};
