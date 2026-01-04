import { Router, Request, Response } from "express";
import { db } from "./db";

const router = Router();

type Topic = {
  id: string;
  title: string;
  [key: string]: any;
};

type AdjacencyList = Map<string, string[]>;

type QueueItem = {
  topicId: string;
  path: Topic[]; // Path from the prereq *up to* the goal
};

router.post("/generate-path", async (req: Request, res: Response) => {
  const { instructorId, knownTopics, goalTopic } = req.body;

  if (!instructorId || !knownTopics || !goalTopic) {
    return res.status(400).json({
      message: "instructorId, knownTopics (array), and goalTopic are required",
    });
  }

  try {
    // 1. Fetch all graph data
    const topicsResult = await db.query(
      "SELECT * FROM topics WHERE instructor_id = $1",
      [instructorId]
    );
    const edgesResult = await db.query(
      "SELECT * FROM edges WHERE instructor_id = $1",
      [instructorId]
    );

    const allTopics: Topic[] = topicsResult.rows;
    const allEdges: { source_topic_id: string; target_topic_id: string }[] =
      edgesResult.rows;

    if (allTopics.length === 0) {
      return res
        .status(404)
        .json({ message: "No topics found for this instructor" });
    }

    const topicsMap = new Map<string, Topic>(
      allTopics.map((topic) => [topic.id, topic])
    );

    // 2. Build the *REVERSED* adjacency list (topic -> [prerequisites])
    const reverseAdjList: AdjacencyList = new Map();
    allTopics.forEach((topic) => reverseAdjList.set(topic.id, []));
    allEdges.forEach((edge) => {
      // Ensure the target_topic_id exists in the map before pushing
      if (reverseAdjList.has(edge.target_topic_id)) {
        reverseAdjList.get(edge.target_topic_id)!.push(edge.source_topic_id);
      }
    });

    // 3. The Breadth-First Search (BFS) Algorithm
    const queue: QueueItem[] = [];
    const visited = new Set<string>();
    const allValidPaths: Topic[][] = []; // Store all valid paths

    const startTopic = topicsMap.get(goalTopic);
    if (!startTopic) {
      return res.status(404).json({ message: "Goal topic not found" });
    }

    // If student already knows the goal topic, return an empty path
    if (knownTopics.includes(goalTopic)) {
      return res.status(200).json([]);
    }

    // Start queue with the goal topic
    queue.push({ topicId: goalTopic, path: [startTopic] });
    visited.add(goalTopic);

    while (queue.length > 0) {
      const { topicId, path } = queue.shift()!;
      const prerequisites = reverseAdjList.get(topicId) || [];

      // Check for "root" node (a topic with no prerequisites)
      if (prerequisites.length === 0) {
        allValidPaths.push(path); // This is a complete path
      }

      for (const prereqId of prerequisites) {
        // Check for "known" topic
        if (knownTopics.includes(prereqId)) {
          allValidPaths.push(path); // This path is complete, don't explore further
          continue; // Stop searching down this branch
        }

        if (!visited.has(prereqId)) {
          visited.add(prereqId);
          const prereqTopic = topicsMap.get(prereqId);
          if (!prereqTopic) continue;

          const newPath = [prereqTopic, ...path]; // Add prereq to the *front*
          queue.push({ topicId: prereqId, path: newPath });
        }
        // Note: We don't handle cycles because our graph is a DAG
        // In a real-world system, we'd add cycle detection.
      }
    }

    // 4. Process the results
    if (allValidPaths.length === 0) {
      // This can happen if the goal topic is part of a disconnected graph
      // or if the goal topic itself has prerequisites but was never hit (e.g., circular dependency)
      // Check if the start topic itself was a root node
      if ((reverseAdjList.get(goalTopic) || []).length === 0) {
        return res.status(200).json([startTopic]);
      }
      return res
        .status(404)
        .json({ message: "No valid learning path could be generated." });
    }

    // Find the shortest path among all valid ones
    allValidPaths.sort((a, b) => a.length - b.length);
    const shortestPath = allValidPaths[0];

    return res.status(200).json(shortestPath);
  } catch (error) {
    console.error("Error generating path:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
