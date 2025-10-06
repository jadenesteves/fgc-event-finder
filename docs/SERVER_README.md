# FGC Event Finder - Node.js Server Setup

## 🚀 Quick Start

1. **Install Node.js dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm start
   ```

3. **Open your browser:**
   ```
   http://localhost:3000
   ```

## 📦 What This Includes

- **Express.js server** - Fast, minimal web server
- **CORS support** - Eliminates cross-origin issues
- **Static file serving** - Serves your HTML, CSS, JS files
- **Google Sheets proxy** - Optional API endpoint for sheets data
- **Development-friendly** - Easy to start/stop and modify

## 🔧 Commands

```bash
# Install dependencies
npm install

# Start the server
npm start

# Start with auto-restart on file changes (after installing nodemon)
npm install -g nodemon
nodemon server.js
```

## 🎯 Benefits

✅ **No more CORS errors** - Server handles all requests properly  
✅ **Proper HTTP context** - Your app runs in a real web environment  
✅ **Easy development** - Make changes and refresh browser  
✅ **Google Sheets access** - Direct fetch or proxy API available  
✅ **Production ready** - Can easily deploy to hosting services  

## 🌐 How It Works

1. **Static Files**: Serves your `index.html`, CSS, and JavaScript files
2. **CORS Headers**: Adds proper headers to allow external API calls
3. **Proxy API**: Optional `/api/sheets/:id` endpoint to fetch spreadsheet data
4. **Development Server**: Perfect for testing and development

## 🔗 Access Points

- **Main App**: `http://localhost:3000`
- **Direct Sheets Proxy**: `http://localhost:3000/api/sheets/YOUR_SHEET_ID`

Your FGC Event Finder will now work perfectly with Google Sheets! 🎮