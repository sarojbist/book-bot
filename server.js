const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const config = require("./config/config");
const botRoutes = require("./routes/botRoutes");
const Logger = require("./utils/logger");

/**
 * Express server setup
 */

class Server {
  constructor() {
    this.app = express();
    this.port = config.port;

    this.setupMiddleware();
    this.setupRoutes();
    this.setupErrorHandling();
  }

  /**
   * Setup middleware
   */
  setupMiddleware() {
    // Security middleware
    this.app.use(helmet());

    // CORS middleware
    this.app.use(cors());

    // Body parsing middleware
    this.app.use(express.json({ limit: "10mb" }));
    this.app.use(express.urlencoded({ extended: true, limit: "10mb" }));

    // Logging middleware
    if (config.nodeEnv === "development") {
      this.app.use(morgan("dev"));
    }
  }

  /**
   * Setup routes
   */
  setupRoutes() {
    // Health check route
    this.app.get("/health", (req, res) => {
      res.status(200).json({
        success: true,
        message: "Server is running",
        timestamp: new Date().toISOString(),
        environment: config.nodeEnv,
      });
    });

    // Bot routes
    this.app.use("/api/bot", botRoutes);

    // 404 handler
    this.app.use("*", (req, res) => {
      res.status(404).json({
        success: false,
        message: "Route not found",
      });
    });
  }

  /**
   * Setup error handling
   */
  setupErrorHandling() {
    // Global error handler
    this.app.use((error, req, res, next) => {
      Logger.error("Global error handler:", error);

      // Multer errors
      if (error.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          success: false,
          message: "File too large",
          error: `Maximum file size is ${config.maxFileSize} bytes`,
        });
      }

      if (error.code === "LIMIT_FILE_COUNT") {
        return res.status(400).json({
          success: false,
          message: "Too many files",
          error: `Maximum ${config.maxBatchSize} files allowed`,
        });
      }

      if (error.message.includes("Invalid file type")) {
        return res.status(400).json({
          success: false,
          message: "Invalid file type",
          error: "Only image files are allowed",
        });
      }

      // Default error response
      res.status(500).json({
        success: false,
        message: "Internal server error",
        error:
          config.nodeEnv === "development"
            ? error.message
            : "Something went wrong",
      });
    });
  }

  /**
   * Start the server
   */
  start() {
    this.app.listen(this.port, () => {
      Logger.info(`Server running on port ${this.port}`);
      Logger.info(`Environment: ${config.nodeEnv}`);
      Logger.info(`Health check: http://localhost:${this.port}/health`);
    });
  }
}

// Start server
const server = new Server();
server.start();

module.exports = Server;
