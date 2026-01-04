import { Router, Request, Response } from "express";
import { db } from "./db";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const router = Router();

// --- Register a new instructor ---
// POST /api/auth/register
router.post("/register", async (req: Request, res: Response) => {
  const { email, password } = req.body;

  console.log();
  console.log(req.body);
  console.log();
  // 1. Basic validation
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    // 2. Check if instructor already exists
    const existingInstructor = await db.query(
      "SELECT * FROM instructors WHERE email = $1",
      [email]
    );

    if (existingInstructor.rows.length > 0) {
      return res.status(409).json({ message: "Email already in use" });
    }

    // 3. Hash the password
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // 4. Insert new instructor into the database
    const newInstructor = await db.query(
      "INSERT INTO instructors (email, password_hash) VALUES ($1, $2) RETURNING id, email, created_at",
      [email, passwordHash]
    );

    // 5. Return the new instructor (without the password hash)
    res.status(201).json({
      message: "Instructor registered successfully",
      instructor: newInstructor.rows[0],
    });
  } catch (error) {
    console.error("Error during registration:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// --- Login an existing instructor ---
// POST /api/auth/login
router.post("/login", async (req: Request, res: Response) => {
  const { email, password } = req.body;

  // 1. Basic validation
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    // 2. Find the instructor
    const user = await db.query("SELECT * FROM instructors WHERE email = $1", [
      email,
    ]);

    if (user.rows.length === 0) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const instructor = user.rows[0];

    // 3. Compare the password
    const passwordMatch = await bcrypt.compare(
      password,
      instructor.password_hash
    );

    if (!passwordMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // 4. Create a JSON Web Token (JWT)
    // We add a 'SECRET' to our .env file for this
    const token = jwt.sign(
      { instructorId: instructor.id, email: instructor.email },
      process.env.JWT_SECRET || "your_default_secret_key", // Fallback
      { expiresIn: "1h" } // Token expires in 1 hour
    );

    // 5. Return the token
    res.status(200).json({
      message: "Login successful",
      token: token,
    });
  } catch (error) {
    console.error("Error during login:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// GET /api/auth/instructors
router.get("/instructors", async (req: Request, res: Response) => {
  try {
    // We only return the ID and Email (as a name)
    const instructors = await db.query(
      "SELECT id, email FROM instructors ORDER BY created_at ASC"
    );
    res.status(200).json(instructors.rows);
  } catch (error) {
    console.error("Error fetching instructors:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
