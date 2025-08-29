const TelegramService = require("./services/telegramService");
const Logger = require("./utils/logger");

/**
 * Standalone bot script for direct bot operations
 */
class TelegramBot {
  constructor() {
    this.telegramService = new TelegramService();
  }

  /**
   * Initialize bot and setup commands
   */

  async init() {
    try {
      // Test connection
      const connectionResult = await this.telegramService.testConnection();
      if (!connectionResult.success) {
        Logger.error("Failed to connect to Telegram:", connectionResult.error);
        process.exit(1);
      }

      // Setup bot commands
      this.setupCommands();

      // Start polling
      this.telegramService.startPolling();
    } catch (error) {
      Logger.error("Error initializing bot:", error);
      process.exit(1);
    }
  }

  /**
   * Setup bot commands (optional - for handling incoming messages)
   */
  setupCommands() {
    const bot = this.telegramService.bot;

    // Start command
    bot.command("start", (ctx) => {
      ctx.reply(
        "Welcome to Image Posting Bot! 📸\n\nThis bot can post images to your channel."
      );
    });

    // Echo text messages
    bot.on("text", async (ctx) => {
      const userMessage = ctx.message.text;
      const userName = ctx.from.first_name || "User";

      console.log("this is msg data", ctx.from);

      if (userMessage === "photo") {
        await this.telegramService.postImageFromUrl(
          "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQWbSoiq-6530j-soFrwWc4Kg89bdqWsL6v9Q&s",
          "hello boss"
        );
      } else {
        console.log(`Received from ${userName}: ${userMessage}`);

        // Post the message to the channel
        const result = await this.telegramService.postText(
          `<b>${userName}:</b> ${userMessage}`
        );

        if (result.success) {
          ctx.reply("Your message was posted to the channel ✅");
        } else {
          ctx.reply("Failed to post your message 😢");
        }
      }
    });

    // Help command
    bot.command("help", (ctx) => {
      const helpText = `
🤖 *Image Posting Bot Commands*

Available commands:
• /start - Start the bot
• /help - Show this help message
• /status - Check bot status

This bot is designed to post images to channels via API endpoints.
            `;
      ctx.reply(helpText, { parse_mode: "Markdown" });
    });

    // Status command
    bot.command("status", async (ctx) => {
      try {
        const channelInfo = await this.telegramService.getChannelInfo();
        const status = channelInfo.success ? "✅ Connected" : "❌ Disconnected";
        ctx.reply(
          `Bot Status: ${status}\nChannel: ${this.telegramService.channelId}`
        );
      } catch (error) {
        ctx.reply("Error checking status");
      }
    });

    Logger.info("Bot commands setup completed");
  }
}

// Run bot if this file is executed directly
if (require.main === module) {
  const bot = new TelegramBot();
  bot.init();
}

module.exports = TelegramBot;
