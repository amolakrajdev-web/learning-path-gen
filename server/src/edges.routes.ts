import { Router, Response } from "express";
import { db } from "./db";
import { authMiddleware, AuthRequest } from "./auth.middleware";

const router = Router();

// --- 1. CREATE a new edge (prerequisite) ---
// POST /api/edges
router.post(
  "/",
  authMiddleware, // Protected
  async (req: AuthRequest, res: Response) => {
    const { source_topic_id, target_topic_id } = req.body;
    const instructorId = req.instructor?.instructorId;

    // 1. Validation
    if (!source_topic_id || !target_topic_id) {
      return res
        .status(400)
        .json({ message: "Source and target topic IDs are required" });
    }

    if (source_topic_id === target_topic_id) {
      return res
        .status(400)
        .json({ message: "A topic cannot be a prerequisite of itself" });
    }

    try {
      // 2. Verify both topics belong to the instructor (for security)
      const topics = await db.query(
        "SELECT id FROM topics WHERE id = ANY($1::uuid[]) AND instructor_id = $2",
        [[source_topic_id, target_topic_id], instructorId]
      );

      if (topics.rows.length !== 2) {
        return res
          .status(404)
          .json({
            message: "One or both topics not found, or you do not own them",
          });
      }

      // 3. Create the edge
      const newEdge = await db.query(
        "INSERT INTO edges (source_topic_id, target_topic_id, instructor_id) VALUES ($1, $2, $3) RETURNING *",
        [source_topic_id, target_topic_id, instructorId]
      );

      res.status(201).json(newEdge.rows[0]);
    } catch (error: any) {
      // Handle potential duplicate edge (from our SQL UNIQUE constraint)
      if (error.code === "23505") {
        // '23505' is the code for 'unique_violation'
        return res
          .status(409)
          .json({ message: "This prerequisite link already exists" });
      }
      console.error("Error creating edge:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  }
);

// --- 2. DELETE an edge ---
// DELETE /api/edges/:edgeId
router.delete(
  "/:edgeId",
  authMiddleware, // Protected
  async (req: AuthRequest, res: Response) => {
    const { edgeId } = req.params;
    const instructorId = req.instructor?.instructorId;

    try {
      const result = await db.query(
        "DELETE FROM edges WHERE id = $1 AND instructor_id = $2 RETURNING *",
        [edgeId, instructorId]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          message: "Edge not found or you do not have permission to delete it",
        });
      }

      res.status(200).json({ message: "Edge deleted successfully" });
    } catch (error) {
      console.error("Error deleting edge:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  }
);

// --- 3. GET FULL GRAPH (Topics and Edges) ---
// THIS HAS BEEN MOVED TO graph.routes.ts

export default router;
