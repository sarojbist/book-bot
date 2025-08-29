const dotenv = require("dotenv");
dotenv.config();

/**
 * Application configuration
 */
const config = {
  // Server configuration
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || "development",

  // Bot configuration
  botToken: process.env.BOT_TOKEN,
  channelId: process.env.CHANNEL_ID,

  // Upload configuration
  uploadDir: process.env.UPLOAD_DIR || "uploads",
  maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB

  // Allowed image formats
  allowedFormats: [".jpg", ".jpeg", ".png", ".gif", ".bmp", ".webp"],

  // Rate limiting
  postDelay: 1000, // 1 second between posts
  maxBatchSize: 10, // Maximum images in batch
};

// Validate required environment variables
const requiredEnvVars = ["BOT_TOKEN", "CHANNEL_ID"];
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`Missing required environment variable: ${envVar}`);
    process.exit(1);
  }
}

module.exports = config;
