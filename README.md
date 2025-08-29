# Telegram Image Bot

A complete Node.js application for posting images with captions to Telegram channels using the Telegraf library.

## Features

- 📸 Post single images with captions
- 🌐 Post images from URLs
- 📚 Batch posting multiple images
- 🔧 RESTful API endpoints
- 🛡️ Input validation and error handling
- 📊 Bot status monitoring
- 🔒 Security middleware
- 📝 Comprehensive logging

## Installation

1. Clone the repository
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file with your configuration:

   ```env
   BOT_TOKEN=your_bot_token_here
   CHANNEL_ID=@your_channel_or_chat_id
   PORT=3000
   NODE_ENV=development
   ```

4. Start the server:
   ```bash
   npm start
   # or for development
   npm run dev
   ```

## API Endpoints

### Health Check

- `GET /health` - Server health check

### Bot Operations

- `GET /api/bot/test` - Test bot connection
- `GET /api/bot/status` - Get bot status
- `GET /api/bot/channel-info` - Get channel information
- `POST /api/bot/post-image` - Post single image (multipart/form-data)
- `POST /api/bot/post-image-url` - Post image from URL
- `POST /api/bot/post-multiple` - Post multiple images

## Usage Examples

### Post Single Image

```bash
curl -X POST http://localhost:3000/api/bot/post-image \
  -F "image=@path/to/your/image.jpg" \
  -F "caption=Your image caption"
```

### Post Image from URL

```bash
curl -X POST http://localhost:3000/api/bot/post-image-url \
  -H "Content-Type: application/json" \
  -d '{
    "imageUrl": "https://example.com/image.jpg",
    "caption": "Image from URL"
  }'
```

## Project Structure

```
telegram-image-bot/
├── config/
│   └── config.js          # Application configuration
├── controllers/
│   └── botController.js   # API controllers
├── middleware/
│   └── upload.js          # File upload middleware
├── routes/
│   └── botRoutes.js       # API routes
├── services/
│   └── TelegramService.js # Telegram bot service
├── utils/
│   └── logger.js          # Logging utility
├── uploads/               # Uploaded files directory
├── .env                   # Environment variables
├── bot.js                 # Standalone bot script
├── server.js              # Express server
├── package.json           # Dependencies and scripts
└── README.md              # Documentation
```

## Scripts

- `npm start` - Start the production server
- `npm run dev` - Start development server with nodemon
- `npm run bot` - Run standalone bot (polling mode)

## Environment Variables

- `BOT_TOKEN` - Your Telegram bot token (required)
- `CHANNEL_ID` - Target channel ID or username (required)
- `PORT` - Server port (default: 3000)
- `NODE_ENV` - Environment (development/production)
- `UPLOAD_DIR` - Upload directory (default: uploads)
- `MAX_FILE_SIZE` - Maximum file size in bytes (default: 10MB)

## License

MIT License
