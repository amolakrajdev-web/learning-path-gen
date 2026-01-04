import { db, dbPool } from "./db";
import bcrypt from "bcrypt";

/*
=================================
  HUMONGOUS, RICH, GENUINE DATA
=================================
*/

const curricula = [
  {
    // --- INSTRUCTOR 1: The Full-Stack Web Architect ---
    instructor: {
      email: "web.architect@learning.com",
      password: "password123",
    },
    // --- 20 TOTAL TOPICS ---
    topics: [
      // 1. Core Foundations
      {
        key: "git",
        title: "Git & Version Control",
        description:
          "Core concepts of Git, branching, merging, and using GitHub.",
        resources_url: "https://git-scm.com/book/en/v2",
      },
      {
        key: "html",
        title: "HTML5 Foundations",
        description: "Learn the core semantic structure of all websites.",
        resources_url: "https://developer.mozilla.org/en-US/docs/Web/HTML",
      },
      {
        key: "css",
        title: "CSS3 & Modern Layouts",
        description:
          "Style your sites with Flexbox, Grid, and custom properties.",
        resources_url: "https://developer.mozilla.org/en-US/docs/Web/CSS",
      },
      // 2. JavaScript Journey
      {
        key: "js-basics",
        title: "JavaScript Basics (ES6+)",
        description: "Variables, data types, functions, arrays, and objects.",
        resources_url:
          "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide",
      },
      {
        key: "js-dom",
        title: "DOM Manipulation",
        description:
          "Interact with the HTML page, handle events, and change content.",
        resources_url:
          "https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model",
      },
      {
        key: "js-async",
        title: "Asynchronous JavaScript",
        description:
          "Master Promises, async/await, and fetching data from APIs.",
        resources_url:
          "https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Asynchronous",
      },
      {
        key: "typescript",
        title: "TypeScript",
        description:
          "Add static types to JavaScript for large-scale applications.",
        resources_url: "https://www.typescriptlang.org/docs/",
      },
      // 3. React Frontend Journey
      {
        key: "react-basics",
        title: "React Fundamentals",
        description: "Components, JSX, Props, and State.",
        resources_url: "https://react.dev/learn",
      },
      {
        key: "react-hooks",
        title: "React Hooks",
        description:
          "Manage state and side effects with useState, useEffect, and useContext.",
        resources_url: "https://react.dev/reference/react",
      },
      {
        key: "react-router",
        title: "React Router",
        description: "Client-side routing for multi-page React applications.",
        resources_url: "https://reactrouter.com/",
      },
      {
        key: "react-state",
        title: "Advanced State Management",
        description:
          "Global state management with libraries like Zustand or Redux Toolkit.",
        resources_url: "https://zustand-demo.pmnd.rs/",
      },
      // 4. Node.js Backend Journey
      {
        key: "node-basics",
        title: "Node.js & NPM",
        description: "Understand the Node.js runtime and package management.",
        resources_url: "https://nodejs.org/docs/",
      },
      {
        key: "express",
        title: "Express.js",
        description: "Build robust and scalable RESTful APIs with Express.",
        resources_url: "https://expressjs.com/",
      },
      // 5. Database Journey
      {
        key: "sql-basics",
        title: "SQL Foundations",
        description:
          "Learn to query relational databases with SQL (SELECT, JOIN, etc.).",
        resources_url: "https://www.w3schools.com/sql/",
      },
      {
        key: "postgres",
        title: "PostgreSQL",
        description:
          "Advanced SQL, indexing, and transactions in a powerful open-source DB.",
        resources_url: "https://www.postgresql.org/docs/",
      },
      {
        key: "prisma",
        title: "Prisma ORM",
        description:
          "A next-generation, type-safe ORM for Node.js and TypeScript.",
        resources_url: "https://www.prisma.io/docs/",
      },
      // 6. Full-Stack Journey
      {
        key: "nextjs-basics",
        title: "Next.js Fundamentals",
        description:
          "File-based routing, Server Components, and data fetching.",
        resources_url: "https://nextjs.org/docs",
      },
      {
        key: "nextjs-auth",
        title: "Authentication in Next.js",
        description:
          "Secure your application with NextAuth.js or custom JWT logic.",
        resources_url: "https://next-auth.js.org/getting-started/example",
      },
      {
        key: "nextjs-api",
        title: "Next.js API Routes",
        description:
          "Build your backend API directly inside your Next.js application.",
        resources_url:
          "https://nextjs.org/docs/app/building-your-application/routing/route-handlers",
      },
      {
        key: "vercel",
        title: "Deployment with Vercel",
        description: "One-click deployments and CI/CD for modern web apps.",
        resources_url: "https://vercel.com/docs",
      },
    ],
    // --- 20 TOTAL EDGES ---
    edges: [
      // Foundation Path
      { from: "git", to: "html" },
      { from: "html", to: "css" },
      { from: "css", to: "js-basics" },
      { from: "js-basics", to: "js-dom" },
      { from: "js-dom", to: "js-async" },
      { from: "js-async", to: "typescript" },
      // React Path
      { from: "js-basics", to: "react-basics" },
      { from: "js-dom", to: "react-basics" },
      { from: "typescript", to: "react-basics" }, // React is better with TS
      { from: "react-basics", to: "react-hooks" },
      { from: "react-hooks", to: "react-router" },
      { from: "react-hooks", to: "react-state" },
      // Backend Path
      { from: "typescript", to: "node-basics" },
      { from: "node-basics", to: "express" },
      { from: "sql-basics", to: "postgres" },
      { from: "postgres", to: "prisma" },
      { from: "node-basics", to: "prisma" },
      // Full-Stack Capstone Path
      { from: "react-hooks", to: "nextjs-basics" },
      { from: "react-router", to: "nextjs-basics" },
      { from: "express", to: "nextjs-api" },
      { from: "prisma", to: "nextjs-api" },
      { from: "nextjs-basics", to: "nextjs-auth" },
      { from: "nextjs-api", to: "nextjs-auth" },
      { from: "nextjs-basics", to: "vercel" },
    ],
  },
  {
    // --- INSTRUCTOR 2: The Cloud & DevOps Engineer ---
    instructor: {
      email: "cloud.engineer@learning.com",
      password: "password123",
    },
    // --- 13 TOTAL TOPICS ---
    topics: [
      {
        key: "linux",
        title: "Linux Command Line",
        description:
          "File system navigation, shell scripting (bash), and permissions.",
        resources_url:
          "https://ubuntu.com/tutorials/command-line-for-beginners",
      },
      {
        key: "networking",
        title: "Networking Fundamentals",
        description: "TCP/IP, HTTP/S, DNS, Load Balancers, and Firewalls.",
        resources_url: "https://www.cloudflare.com/learning/network-layer/",
      },
      {
        key: "python",
        title: "Python for Automation",
        description: "Using Python for scripting, automation, and simple APIs.",
        resources_url: "https://automatetheboringstuff.com/",
      },
      {
        key: "aws-core",
        title: "AWS Core Services",
        description:
          "IAM (Users, Roles), EC2 (Instances), S3 (Storage), and VPC (Networking).",
        resources_url: "https://aws.amazon.com/getting-started/",
      },
      {
        key: "docker",
        title: "Docker & Containers",
        description: "Build, run, and manage applications with Dockerfiles.",
        resources_url: "https://docs.docker.com/get-started/",
      },
      {
        key: "docker-compose",
        title: "Docker Compose",
        description: "Define and run multi-container applications locally.",
        resources_url: "https://docs.docker.com/compose/",
      },
      {
        key: "github-actions",
        title: "CI/CD with GitHub Actions",
        description: "Automate testing and building of your container images.",
        resources_url: "https://docs.github.com/en/actions",
      },
      {
        key: "k8s-basics",
        title: "Kubernetes Fundamentals",
        description: "Orchestration with Pods, Services, and Deployments.",
        resources_url: "https://kubernetes.io/docs/concepts/",
      },
      {
        key: "aws-eks",
        title: "AWS EKS (Managed Kubernetes)",
        description:
          "Deploy and manage a production-grade Kubernetes cluster on AWS.",
        resources_url: "https://aws.amazon.com/eks/",
      },
      {
        key: "helm",
        title: "Helm: The K8s Package Manager",
        description:
          "Define, install, and upgrade applications with Helm charts.",
        resources_url: "https://helm.sh/docs/",
      },
      {
        key: "prometheus",
        title: "Prometheus Monitoring",
        description: "Collect and store time-series metrics from your cluster.",
        resources_url: "https://prometheus.io/docs/introduction/overview/",
      },
      {
        key: "grafana",
        title: "Grafana Dashboards",
        description:
          "Visualize your Prometheus metrics in beautiful dashboards.",
        resources_url: "https://grafana.com/docs/grafana/latest/",
      },
      {
        key: "terraform",
        title: "Infrastructure as Code (Terraform)",
        description:
          "Define and manage your cloud infrastructure (AWS, etc.) as code.",
        resources_url: "https://developer.hashicorp.com/terraform/docs",
      },
    ],
    // --- 14 TOTAL EDGES ---
    edges: [
      { from: "linux", to: "networking" },
      { from: "linux", to: "python" },
      { from: "networking", to: "aws-core" },
      { from: "aws-core", to: "terraform" },
      { from: "linux", to: "docker" },
      { from: "docker", to: "docker-compose" },
      { from: "python", to: "github-actions" },
      { from: "docker", to: "github-actions" },
      { from: "docker-compose", to: "k8s-basics" },
      { from: "networking", to: "k8s-basics" },
      { from: "github-actions", to: "k8s-basics" },
      { from: "aws-core", to: "aws-eks" },
      { from: "k8s-basics", to: "aws-eks" },
      { from: "k8s-basics", to: "helm" },
      { from: "helm", to: "prometheus" },
      { from: "prometheus", to: "grafana" },
      { from: "k8s-basics", to: "prometheus" },
    ],
  },
];

/*
=================================
  THE SEED SCRIPT (No changes needed)
=================================
*/

async function seedDatabase() {
  const client = await dbPool.connect(); // Get a single client for transaction

  try {
    console.log("--- Starting database seed ---");
    await client.query("BEGIN"); // Start a transaction

    // 1. Clear all existing data in the correct order
    console.log("Clearing old data...");
    await client.query("DELETE FROM edges");
    await client.query("DELETE FROM topics");
    await client.query("DELETE FROM instructors");

    // 2. Loop through each curriculum
    for (const curriculum of curricula) {
      // 2a. Create the instructor
      const { email, password } = curriculum.instructor;
      const saltRounds = 10;
      const passwordHash = await bcrypt.hash(password, saltRounds);

      const instructorRes = await client.query(
        "INSERT INTO instructors (email, password_hash) VALUES ($1, $2) RETURNING id",
        [email, passwordHash]
      );
      const instructorId = instructorRes.rows[0].id;
      console.log(`Created instructor: ${email} (ID: ${instructorId})`);

      // 2b. Create all topics for this instructor
      const topicKeyToIdMap = new Map<string, string>();
      console.log(`  -> Creating ${curriculum.topics.length} topics...`);

      for (const topic of curriculum.topics) {
        const { key, title, description, resources_url } = topic;
        const topicRes = await client.query(
          "INSERT INTO topics (instructor_id, title, description, resources_url) VALUES ($1, $2, $3, $4) RETURNING id",
          [instructorId, title, description, resources_url]
        );
        const newTopicId = topicRes.rows[0].id;
        topicKeyToIdMap.set(key, newTopicId); // Map our 'js-basics' key to the new UUID
      }

      // 2c. Create all edges for this instructor
      console.log(`  -> Creating ${curriculum.edges.length} edges...`);
      for (const edge of curriculum.edges) {
        const sourceId = topicKeyToIdMap.get(edge.from);
        const targetId = topicKeyToIdMap.get(edge.to);

        if (!sourceId || !targetId) {
          console.warn(
            `Could not create edge ${edge.from} -> ${edge.to}. ID not found.`
          );
          continue;
        }

        await client.query(
          "INSERT INTO edges (source_topic_id, target_topic_id, instructor_id) VALUES ($1, $2, $3)",
          [sourceId, targetId, instructorId]
        );
      }
    }

    await client.query("COMMIT"); // Commit the transaction
    console.log("--- Database seeded successfully! ---");
  } catch (error) {
    await client.query("ROLLBACK"); // Roll back all changes if an error occurs
    console.error("--- Database seed failed ---");
    console.error(error);
  } finally {
    client.release(); // Release the client back to the pool
    await dbPool.end(); // Close all connections
  }
}

// Run the script
seedDatabase();
