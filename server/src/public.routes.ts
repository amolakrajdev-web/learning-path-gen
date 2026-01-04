import { Router, Request, Response } from "express";
import { db } from "./db";

const router = Router();

// --- GET PUBLIC GRAPH (Topics and Edges) for ONE instructor ---
// GET /api/public/graph/:instructorId
router.get("/graph/:instructorId", async (req: Request, res: Response) => {
  const { instructorId } = req.params;

  try {
    // Get all topics for this instructor
    const topicsResult = await db.query(
      "SELECT * FROM topics WHERE instructor_id = $1",
      [instructorId]
    );

    // We only need to send the topics for the student to choose from
    res.status(200).json({
      nodes: topicsResult.rows,
      edges: [], // Student doesn't need the edges, only the path algorithm
    });
  } catch (error) {
    console.error("Error fetching public graph data:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
