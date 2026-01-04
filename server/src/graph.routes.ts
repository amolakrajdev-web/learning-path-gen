import { Router, Response } from "express";
import { db } from "./db";
import { authMiddleware, AuthRequest } from "./auth.middleware";

const router = Router();

// --- GET FULL GRAPH (Topics and Edges) ---
// GET /api/graph
router.get(
  "/", // The path is just '/' because server.ts will mount it at '/api/graph'
  authMiddleware, // Protected
  async (req: AuthRequest, res: Response) => {
    const instructorId = req.instructor?.instructorId;

    try {
      // Get all topics for this instructor
      const topicsResult = await db.query(
        "SELECT * FROM topics WHERE instructor_id = $1",
        [instructorId]
      );

      // Get all edges for this instructor
      const edgesResult = await db.query(
        "SELECT * FROM edges WHERE instructor_id = $1",
        [instructorId]
      );

      // Return everything in one clean object
      res.status(200).json({
        nodes: topicsResult.rows,
        edges: edgesResult.rows,
      });
    } catch (error) {
      console.error("Error fetching graph data:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  }
);

export default router;
