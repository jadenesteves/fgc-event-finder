# 🥊 FGC Event Finder

> A modern, high-performance web application for discovering Fighting Game Community (FGC) tournaments, locals, and events worldwide.

## 🚧 **Work in Progress** 

**This project is currently under active development.** While the core functionality is working (ultra-fast geocoding, Google Sheets integration, interactive mapping), some features are still being refined and additional functionality is planned.

**Current Status:**
- ✅ **Core Features Complete**: Mapping, filtering, geocoding database, Google Sheets integration
- ✅ **Performance Optimized**: Ultra-fast SQLite caching and progressive loading
- 🔄 **In Development**: Additional filtering options, enhanced UI/UX, mobile optimizations
- 📋 **Planned**: User accounts, event submission, advanced analytics

![FGC Event Finder](https://img.shields.io/badge/Status-Work%20in%20Progress-yellow)
![Version](https://img.shields.io/badge/Version-1.0.0--beta-orange)
![License](https://img.shields.io/badge/License-MIT-green)
![Build](https://img.shields.io/badge/Build-Stable-brightgreen)

## ✨ Features

### 🗺️ **Interactive Mapping**
- **Leaflet.js Integration**: Fast, responsive maps without API keys
- **Clustered Markers**: Efficient display of 500+ events
- **Real-time Updates**: Events populate progressively as coordinates load

### ⚡ **Ultra-Fast Performance**
- **SQLite Database Caching**: Instant coordinate lookups after first load
- **Progressive Loading**: Events appear immediately while geocoding runs in background
- **Smart Caching**: Intelligent duplicate prevention and cache management

### 🔍 **Advanced Filtering**
- **Multi-Game Support**: Filter by Street Fighter 6, Tekken 8, Guilty Gear Strive, and more
- **Geographic Search**: Location-based filtering with distance calculations
- **Date Ranges**: Find events by specific time periods
- **Tag System**: Organize events by tournament type, skill level, etc.

### 📊 **Google Sheets Integration**
- **Live Data Source**: Direct connection to Google Sheets for real-time updates
- **CSV Export Method**: Reliable data fetching with CORS proxy fallback
- **Automated Geocoding**: Addresses automatically converted to coordinates

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ (for development server and geocoding database)
- Modern web browser with JavaScript enabled

### Installation
```bash
# Clone the repository
git clone <your-repo-url>
cd FGCmap

# Install dependencies
npm install

# Start the development server
npm start
```

### First Run
1. **Open**: Navigate to `http://localhost:3000`
2. **Load Data**: Click "📊 Load Sheets" to fetch Google Sheets data
3. **Wait for Cache**: First load geocodes all addresses (may take a few minutes)
4. **Enjoy Speed**: Subsequent loads are lightning-fast from the database cache

## 🏗️ Architecture

### Backend Services
```
├── server.js              # Express server with CORS and API endpoints
├── geocoding-db.js        # SQLite database service for coordinate caching
└── geocoding.db          # SQLite database file (auto-generated)
```

### Frontend Structure
```
├── index.html            # Main application interface
├── styles.css           # Responsive design and animations
└── js/
    ├── app.js           # Application initialization and UI management
    ├── data.js          # Google Sheets integration and data management
    ├── map.js           # Leaflet map functionality and markers
    ├── filters.js       # Search and filtering logic
    └── events.js        # Event display and interaction
```

## ⚙️ Configuration

### Google Sheets Setup
1. **Create Spreadsheet**: Set up your Google Sheets with event data
2. **Make Public**: Ensure the sheet is publicly accessible
3. **Configure**: Update `GOOGLE_SHEETS_CONFIG` in `js/data.js`:

```javascript
const GOOGLE_SHEETS_CONFIG = {
    spreadsheetId: 'YOUR_SPREADSHEET_ID',
    csvUrl: 'https://docs.google.com/spreadsheets/d/YOUR_SPREADSHEET_ID/export?format=csv&gid=0',
    useCSV: true
};
```

### Required Columns
Your Google Sheets should include these columns:
- **Event Name**: Tournament or event title
- **Location/Address**: Full address for geocoding
- **Date**: Event date
- **Games**: Fighting games featured
- **Type**: Tournament type (Local, Major, etc.)
- **Registration**: Link to registration
- **Additional Info**: Extra details

## 🔧 API Endpoints

The built-in server provides several APIs:

### Geocoding
- `POST /api/geocode` - Batch geocode addresses
- `GET /api/geocoding-stats` - Database cache statistics
- `GET /api/test-geocoding` - Performance testing

### Data
- `GET /api/sheets-proxy` - Google Sheets CORS proxy
- `GET /api/health` - Server health check

## 🎯 Performance Features

### Database-Powered Geocoding
- **First Load**: ~30 seconds to geocode all addresses
- **Subsequent Loads**: <2 seconds from database cache
- **Smart Caching**: Only new addresses trigger API calls
- **Fallback System**: Multiple geocoding services for reliability

### Progressive Loading
- **Immediate Display**: Events show instantly without coordinates
- **Background Processing**: Geocoding happens asynchronously
- **Real-time Updates**: Map updates as coordinates become available
- **Cache Indicators**: Visual feedback on cache status and loading progress

## 🛠️ Development

### Local Development
```bash
# Start development server
npm run dev

# The app will be available at http://localhost:3000
# Server automatically restarts on file changes
```

### Database Management
```bash
# View database stats
curl http://localhost:3000/api/geocoding-stats

# Test geocoding performance
curl http://localhost:3000/api/test-geocoding
```

### Debugging
- **Browser Console**: Detailed logging of data loading and geocoding
- **Network Tab**: Monitor Google Sheets and geocoding API calls
- **Server Logs**: Real-time geocoding progress and database operations

## 📈 Roadmap

- [ ] **User Authentication**: Save favorite events and locations
- [ ] **Event Submission**: Community-driven event additions
- [ ] **Mobile App**: Native iOS/Android applications
- [ ] **Advanced Analytics**: Event trends and community insights
- [ ] **Integration APIs**: Connect with tournament management systems

## 🤝 Contributing

We welcome contributions! Here's how to get started:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Development Guidelines
- Follow existing code style and patterns
- Add comments for complex functionality
- Test with multiple browsers
- Ensure mobile responsiveness
- Update documentation as needed

## 📋 Known Issues

- **Initial Load Time**: First geocoding can take 30+ seconds for large datasets
- **CORS Limitations**: Some proxy services may be intermittently unavailable
- **Rate Limiting**: Geocoding APIs have usage limits

## 🧪 Testing

### Manual Testing Checklist
- [ ] Google Sheets data loads successfully
- [ ] Map displays events correctly
- [ ] Filters work as expected
- [ ] Mobile responsive design functions
- [ ] Database caching improves performance
- [ ] Geocoding progress shows accurately

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Fighting Game Community**: For the passion and events that make this useful
- **Leaflet.js**: Excellent open-source mapping library
- **OpenStreetMap**: Free and open geographic data
- **Nominatim**: Geocoding service based on OSM data

## 📞 Support

- **Issues**: Report bugs via GitHub Issues
- **Discussions**: Feature requests and questions via GitHub Discussions

---

**Built with ❤️ for the Fighting Game Community**