import express, { Request, Response } from "express";
import cors from "cors"; // <-- 1. Import cors
import { db } from "./db";
import authRoutes from "./auth.routes";
import topicRoutes from "./topics.routes";
import edgeRoutes from "./edges.routes";
import graphRoutes from "./graph.routes";
import pathRoutes from "./path.routes";
import publicRoutes from "./public.routes";

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middleware ---

// 2. Set up CORS middleware
app.use(
    cors({
        // This allows your frontend to talk to the backend.
        // In production, you can replace '*' with your actual Vercel frontend URL for better security.
        origin: process.env.NODE_ENV === "production" ? "*" : "http://localhost:4200",
        methods: ["GET", "POST", "PUT", "DELETE"],
        credentials: true,
    })
);
app.use(express.json());

// --- API Routes ---
app.use("/api/auth", authRoutes);
app.use("/api/topics", topicRoutes);
app.use("/api/edges", edgeRoutes);
app.use("/api/graph", graphRoutes);
app.use("/api", pathRoutes);
app.use("/api/public", publicRoutes);

// Test route
app.get("/api/test-db", async (req: Request, res: Response) => {
    try {
        const result = await db.query("SELECT NOW()");
        res.status(200).json({
            message: "Database connection successful!",
            time: result.rows[0].now,
        });
    } catch (error) {
        console.error("Error connecting to database:", error);
        res.status(500).json({ message: "Database connection failed" });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
