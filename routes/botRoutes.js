const express = require("express");
const BotController = require("../controllers/botController");
const upload = require("../middleware/upload");

const router = express.Router();
const botController = new BotController();

/**
 * Bot routes
 */

// Test bot connection
router.get("/test", botController.testBot.bind(botController));

// Get bot status
router.get("/status", botController.getBotStatus.bind(botController));

// Get channel info
router.get("/channel-info", botController.getChannelInfo.bind(botController));

// Post single image
router.post(
  "/post-image",
  upload.single("image"),
  botController.postImage.bind(botController)
);

// Post image from URL
router.post(
  "/post-image-url",
  botController.postImageFromUrl.bind(botController)
);

// Post multiple images
router.post(
  "/post-multiple",
  upload.array("images", 10),
  botController.postMultipleImages.bind(botController)
);

module.exports = router;
