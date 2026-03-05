import "dotenv/config";
import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import router from "./server/routes/reportRoutes";
import { initDb } from "./server/db/database";
import swaggerUi from "swagger-ui-express";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize Database
  initDb();

  app.use(express.json());

  // Swagger Documentation
  const swaggerDocument = {
    openapi: "3.0.0",
    info: {
      title: "TrustScan AI API",
      version: "1.0.0",
      description: "API for AI-powered website trust score analysis"
    },
    paths: {
      "/api/analyze": {
        post: {
          summary: "Analyze a website",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: { url: { type: "string" } }
                }
              }
            }
          },
          responses: { 201: { description: "Analysis complete" } }
        }
      },
      "/api/reports": {
        get: {
          summary: "Get all reports",
          responses: { 200: { description: "List of reports" } }
        }
      }
    }
  };
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

  // API Routes
  app.use("/api", router);

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    app.use(express.static(path.resolve(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.resolve(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Error starting server:", err);
});
