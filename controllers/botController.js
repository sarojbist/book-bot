// controllers/botController.js
const Joi = require("joi");
const path = require("path");
const fs = require("fs");
const config = require("../config/config");
const Logger = require("../utils/logger");
const TelegramService = require("../services/telegramService");

/**
 * Bot controller for handling API requests
 */
class BotController {
  constructor() {
    this.telegramService = new TelegramService();
  }

  /**
   * Test bot connection
   */
  async testBot(req, res) {
    try {
      const result = await this.telegramService.testConnection();

      if (result.success) {
        return res.status(200).json({
          success: true,
          message: "Bot connection successful",
          data: result.data,
        });
      } else {
        return res.status(400).json({
          success: false,
          message: "Bot connection failed",
          error: result.error,
        });
      }
    } catch (error) {
      Logger.error("Error in testBot controller:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
    }
  }

  /**
   * Post single image with caption
   */
  async postImage(req, res) {
    try {
      // Validation schema
      const schema = Joi.object({
        caption: Joi.string().allow("").max(1024).optional(),
      });

      const { error, value } = schema.validate(req.body);
      if (error) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          error: error.details[0].message,
        });
      }

      // Check if file was uploaded
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "No image file uploaded",
        });
      }

      const { caption = "" } = value;
      const imagePath = req.file.path;

      // Post image to channel
      const result = await this.telegramService.postImage(imagePath, caption);

      // Clean up uploaded file
      fs.unlinkSync(imagePath);

      if (result.success) {
        return res.status(200).json({
          success: true,
          message: "Image posted successfully",
          data: {
            messageId: result.messageId,
            caption: result.caption,
          },
        });
      } else {
        return res.status(400).json({
          success: false,
          message: "Failed to post image",
          error: result.error,
        });
      }
    } catch (error) {
      Logger.error("Error in postImage controller:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
    }
  }

  /**
   * Post image from URL
   */
  async postImageFromUrl(req, res) {
    try {
      // Validation schema
      const schema = Joi.object({
        imageUrl: Joi.string().uri().required(),
        caption: Joi.string().allow("").max(1024).optional(),
      });

      const { error, value } = schema.validate(req.body);
      if (error) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          error: error.details[0].message,
        });
      }

      const { imageUrl, caption = "" } = value;

      // Post image to channel
      const result = await this.telegramService.postImageFromUrl(
        imageUrl,
        caption
      );

      if (result.success) {
        return res.status(200).json({
          success: true,
          message: "Image from URL posted successfully",
          data: {
            messageId: result.messageId,
            caption: result.caption,
            url: result.url,
          },
        });
      } else {
        return res.status(400).json({
          success: false,
          message: "Failed to post image from URL",
          error: result.error,
        });
      }
    } catch (error) {
      Logger.error("Error in postImageFromUrl controller:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
    }
  }

  /**
   * Post multiple images
   */
  async postMultipleImages(req, res) {
    try {
      // Check if files were uploaded
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          success: false,
          message: "No image files uploaded",
        });
      }

      // Limit batch size
      if (req.files.length > config.maxBatchSize) {
        return res.status(400).json({
          success: false,
          message: `Maximum ${config.maxBatchSize} images allowed per batch`,
        });
      }

      // Parse captions from request body
      let captions = [];
      if (req.body.captions) {
        try {
          captions = JSON.parse(req.body.captions);
        } catch (e) {
          captions = [];
        }
      }

      // Prepare image data
      const imageData = req.files.map((file, index) => ({
        imagePath: file.path,
        caption: captions[index] || "",
      }));

      // Post images to channel
      const result = await this.telegramService.postMultipleImages(imageData);

      // Clean up uploaded files
      req.files.forEach((file) => {
        fs.unlinkSync(file.path);
      });

      if (result.success) {
        return res.status(200).json({
          success: true,
          message: `Batch posting completed. ${result.successCount}/${result.totalCount} images posted successfully`,
          data: {
            results: result.results,
            successCount: result.successCount,
            totalCount: result.totalCount,
          },
        });
      } else {
        return res.status(400).json({
          success: false,
          message: "Failed to post images",
          error: result.error,
        });
      }
    } catch (error) {
      Logger.error("Error in postMultipleImages controller:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
    }
  }

  /**
   * Get channel information
   */
  async getChannelInfo(req, res) {
    try {
      const result = await this.telegramService.getChannelInfo();

      if (result.success) {
        return res.status(200).json({
          success: true,
          message: "Channel info retrieved successfully",
          data: result.data,
        });
      } else {
        return res.status(400).json({
          success: false,
          message: "Failed to get channel info",
          error: result.error,
        });
      }
    } catch (error) {
      Logger.error("Error in getChannelInfo controller:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
    }
  }

  /**
   * Get bot status and statistics
   */
  async getBotStatus(req, res) {
    try {
      const connectionTest = await this.telegramService.testConnection();
      const channelInfo = await this.telegramService.getChannelInfo();

      return res.status(200).json({
        success: true,
        message: "Bot status retrieved successfully",
        data: {
          botConnected: connectionTest.success,
          botInfo: connectionTest.success ? connectionTest.data : null,
          channelConnected: channelInfo.success,
          channelInfo: channelInfo.success ? channelInfo.data : null,
          config: {
            channelId: config.channelId,
            maxFileSize: config.maxFileSize,
            allowedFormats: config.allowedFormats,
            maxBatchSize: config.maxBatchSize,
          },
        },
      });
    } catch (error) {
      Logger.error("Error in getBotStatus controller:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
    }
  }
}

module.exports = BotController;
