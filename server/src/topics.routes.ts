import { Router, Response } from "express";
import { db } from "./db";
import { authMiddleware, AuthRequest } from "./auth.middleware"; // Import our guard

const router = Router();

// --- 1. CREATE a new topic ---
// POST /api/topics
// This route is PROTECTED. Only a logged-in instructor can create a topic.
router.post(
  "/",
  authMiddleware,
  async (req: AuthRequest, res: Response) => {
    const { title, description, resources_url } = req.body;

    // We get the instructorId from the middleware, not from the request body
    const instructorId = req.instructor?.instructorId;

    if (!title) {
      return res.status(400).json({ message: "Title is required" });
    }

    try {
      const newTopic = await db.query(
        "INSERT INTO topics (title, description, resources_url, instructor_id) VALUES ($1, $2, $3, $4) RETURNING *",
        [title, description, resources_url, instructorId]
      );

      res.status(201).json(newTopic.rows[0]);
    } catch (error) {
      console.error("Error creating topic:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  }
);

// --- 2. GET all topics for the logged-in instructor ---
// GET /api/topics
// This route is also PROTECTED.
router.get(
  "/",
  authMiddleware, // The security guard runs first
  async (req: AuthRequest, res: Response) => {
    const instructorId = req.instructor?.instructorId;

    try {
      const topics = await db.query(
        "SELECT * FROM topics WHERE instructor_id = $1 ORDER BY created_at ASC",
        [instructorId]
      );

      res.status(200).json(topics.rows);
    } catch (error) {
      console.error("Error fetching topics:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  }
);

// --- 3. UPDATE a specific topic ---
// PUT /api/topics/:topicId
// This route is PROTECTED.
router.put(
  "/:topicId",
  authMiddleware, // The security guard runs first
  async (req: AuthRequest, res: Response) => {
    const { topicId } = req.params;
    const { title, description, resources_url } = req.body;
    const instructorId = req.instructor?.instructorId;

    if (!title) {
      return res.status(400).json({ message: "Title is required" });
    }

    try {
      const result = await db.query(
        "UPDATE topics SET title = $1, description = $2, resources_url = $3 WHERE id = $4 AND instructor_id = $5 RETURNING *",
        [title, description, resources_url, topicId, instructorId]
      );

      if (result.rows.length === 0) {
        return res
          .status(404)
          .json({
            message: "Topic not found or you do not have permission to edit it",
          });
      }

      res.status(200).json(result.rows[0]);
    } catch (error) {
      console.error("Error updating topic:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  }
);

// --- 4. DELETE a specific topic ---
// DELETE /api/topics/:topicId
// This route is PROTECTED.
router.delete(
  "/:topicId",
  authMiddleware, // The security guard runs first
  async (req: AuthRequest, res: Response) => {
    const { topicId } = req.params;
    const instructorId = req.instructor?.instructorId;

    try {
      const result = await db.query(
        "DELETE FROM topics WHERE id = $1 AND instructor_id = $2 RETURNING *",
        [topicId, instructorId]
      );

      if (result.rows.length === 0) {
        return res
          .status(404)
          .json({
            message:
              "Topic not found or you do not have permission to delete it",
          });
      }

      res.status(200).json({ message: "Topic deleted successfully" });
    } catch (error) {
      console.error("Error deleting topic:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  }
);

export default router;
