// services/TelegramService.js
const { Telegraf } = require("telegraf");
const fs = require("fs");
const path = require("path");
const config = require("../config/config");
const Logger = require("../utils/logger");

/**
 * Telegram service class for handling bot operations
 */
class TelegramService {
  constructor() {
    this.botToken = config.botToken;
    this.channelId = config.channelId;
    this.bot = new Telegraf(this.botToken);

    this.setupErrorHandling();
  }

  /**
   * Set up error handling for the bot
   */
  setupErrorHandling() {
    this.bot.catch((err, ctx) => {
      Logger.error("Bot error occurred:", err);
    });
  }

  /**
   * Test bot connection
   * @returns {Promise<Object>} Bot info or error
   */
  async testConnection() {
    try {
      const botInfo = await this.bot.telegram.getMe();
      Logger.info(`Bot connected successfully: @${botInfo.username}`);
      return { success: true, data: botInfo };
    } catch (error) {
      Logger.error("Bot connection failed:", error.message);
      return { success: false, error: error.message };
    }
  }

  /**
   * Post an image with caption to the channel
   * @param {string} imagePath - Path to the image file
   * @param {string} caption - Image caption
   * @returns {Promise<Object>} Result object
   */
  async postImage(imagePath, caption = "") {
    try {
      // Validate image exists
      if (!fs.existsSync(imagePath)) {
        throw new Error(`Image file not found: ${imagePath}`);
      }

      // Validate image format
      const fileExtension = path.extname(imagePath).toLowerCase();
      if (!config.allowedFormats.includes(fileExtension)) {
        throw new Error(`Invalid image format: ${fileExtension}`);
      }

      // Create input file
      const photo = { source: imagePath };

      // Send photo to channel
      const result = await this.bot.telegram.sendPhoto(this.channelId, photo, {
        caption: caption,
        parse_mode: "HTML",
      });

      Logger.info(
        `Image posted successfully. Message ID: ${result.message_id}`
      );
      return {
        success: true,
        messageId: result.message_id,
        caption: caption,
      };
    } catch (error) {
      Logger.error("Error posting image:", error.message);
      return { success: false, error: error.message };
    }
  }

  /**
   * Post image from URL
   * @param {string} imageUrl - Image URL
   * @param {string} caption - Image caption
   * @returns {Promise<Object>} Result object
   */
  async postImageFromUrl(imageUrl, caption = "") {
    try {
      const result = await this.bot.telegram.sendPhoto(
        this.channelId,
        imageUrl,
        {
          caption: caption,
          parse_mode: "HTML",
        }
      );

      Logger.info(
        `Image from URL posted successfully. Message ID: ${result.message_id}`
      );
      return {
        success: true,
        messageId: result.message_id,
        caption: caption,
        url: imageUrl,
      };
    } catch (error) {
      Logger.error("Error posting image from URL:", error.message);
      return { success: false, error: error.message };
    }
  }

  /**
   * Post multiple images with delay
   * @param {Array} imageData - Array of {imagePath, caption} objects
   * @returns {Promise<Object>} Result object
   */
  async postMultipleImages(imageData) {
    try {
      const results = [];
      let successCount = 0;

      for (const item of imageData) {
        const result = await this.postImage(item.imagePath, item.caption);
        results.push(result);

        if (result.success) {
          successCount++;
        }

        // Add delay between posts
        if (imageData.indexOf(item) < imageData.length - 1) {
          await this.delay(config.postDelay);
        }
      }

      Logger.info(
        `Batch posting completed. ${successCount}/${imageData.length} images posted successfully`
      );
      return {
        success: true,
        results: results,
        successCount: successCount,
        totalCount: imageData.length,
      };
    } catch (error) {
      Logger.error("Error posting multiple images:", error.message);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get channel information
   * @returns {Promise<Object>} Channel info
   */
  async getChannelInfo() {
    try {
      const channelInfo = await this.bot.telegram.getChat(this.channelId);
      Logger.info("Channel info retrieved successfully");
      return { success: true, data: channelInfo };
    } catch (error) {
      Logger.error("Error getting channel info:", error.message);
      return { success: false, error: error.message };
    }
  }

  /**
   * Utility method to add delay
   * @param {number} ms - Milliseconds to delay
   * @returns {Promise}
   */
  delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Start bot polling (for handling incoming messages)
   */
  startPolling() {
    this.bot.launch();
    Logger.info("Bot started polling for messages...");

    // Graceful stop
    process.once("SIGINT", () => this.bot.stop("SIGINT"));
    process.once("SIGTERM", () => this.bot.stop("SIGTERM"));
  }

  /**
   * Post a text message to the channel
   * @param {string} text - The message text
   * @returns {Promise<Object>} Result object
   */
  async postText(text) {
    try {
      const result = await this.bot.telegram.sendMessage(this.channelId, text, {
        parse_mode: "HTML",
      });
      Logger.info(`Text posted successfully. Message ID: ${result.message_id}`);
      return { success: true, messageId: result.message_id };
    } catch (error) {
      Logger.error("Error posting text:", error.message);
      return { success: false, error: error.message };
    }
  }
}

module.exports = TelegramService;
