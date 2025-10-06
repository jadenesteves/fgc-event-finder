# 📚 FGC Event Finder - Developer Documentation

Welcome to the comprehensive documentation for the FGC Event Finder. This guide covers all aspects of development, deployment, and maintenance.

## 📋 Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Performance System](#performance-system)
3. [Database Integration](#database-integration)
4. [Google Sheets Setup](#google-sheets-setup)
5. [API Reference](#api-reference)
6. [Troubleshooting](#troubleshooting)

---

## 🏗️ Architecture Overview

### System Components

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   (Browser)     │    │   (Node.js)     │    │   (SQLite)      │
├─────────────────┤    ├─────────────────┤    ├─────────────────┤
│ • Leaflet Maps  │◄───│ • Express Server│◄───│ • Geocoding     │
│ • Event Display │    │ • CORS Proxy    │    │   Cache         │
│ • Filtering     │    │ • Geocoding API │    │ • Performance   │
│ • UI Controls   │    │ • File Serving  │    │   Metrics       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Data Flow

1. **Initial Load**: Frontend requests events from Google Sheets
2. **Event Processing**: Events displayed immediately with available coordinates
3. **Geocoding**: Missing coordinates geocoded via database-first approach
4. **Progressive Updates**: Map updates as coordinates become available
5. **Caching**: All results stored in SQLite for future instant access

---

## ⚡ Performance System

### Ultra-Fast Loading Strategy

The app uses a multi-tiered performance approach:

#### **Tier 1: Instant Display (0-2 seconds)**
- Events with cached coordinates display immediately
- No waiting for geocoding to complete
- Immediate user interaction possible

#### **Tier 2: Progressive Enhancement (2-30 seconds)**
- Background geocoding for new addresses
- Real-time map updates as coordinates load
- Visual progress indicators

#### **Tier 3: Future Sessions (<1 second)**
- All coordinates cached in SQLite database
- Lightning-fast subsequent loads
- No API delays or rate limiting

### Performance Metrics

| Load Type | Duration | User Experience |
|-----------|----------|-----------------|
| **First Visit** | 30+ seconds | Progressive loading with immediate events |
| **Return Visits** | <2 seconds | Instant full display |
| **Cache Hit Rate** | >95% | Most addresses load from database |

---

## 🗄️ Database Integration

### SQLite Geocoding Cache

The SQLite database provides persistent, high-speed coordinate storage:

#### **Schema Design**
```sql
CREATE TABLE geocoding_cache (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    address TEXT UNIQUE NOT NULL,
    latitude REAL,
    longitude REAL,
    success INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

#### **Key Features**
- **Normalized Addressing**: Consistent address formatting for reliable lookups
- **Success Tracking**: Tracks both successful and failed geocoding attempts
- **Automatic Cleanup**: Removes entries older than 90 days
- **Performance Indexing**: Optimized queries for sub-millisecond lookups

#### **Database Operations**
```javascript
// Get cache statistics
const stats = await geocodingDB.getStats();

// Bulk geocoding with database fallback
const results = await geocodingDB.bulkGeocode(addresses);

// Manual cache management
await geocodingDB.clearOldEntries(); // Remove entries >90 days
```

### Smart Caching Strategy

1. **Database First**: Check SQLite cache for existing coordinates
2. **Batch Processing**: Group new addresses for efficient API calls
3. **Intelligent Fallback**: Use Nominatim API only for cache misses
4. **Persistent Storage**: Store all results for future sessions

---

## 📊 Google Sheets Setup

### Configuration

Update the configuration in `js/data.js`:

```javascript
const GOOGLE_SHEETS_CONFIG = {
    spreadsheetId: 'YOUR_SPREADSHEET_ID',
    csvUrl: 'https://docs.google.com/spreadsheets/d/YOUR_SPREADSHEET_ID/export?format=csv&gid=0',
    useCSV: true,
    corsProxies: [
        'https://api.allorigins.win/raw?url=',
        'https://cors-anywhere.herokuapp.com/',
        'https://thingproxy.freeboard.io/fetch/'
    ]
};
```

### Required Spreadsheet Structure

| Column | Description | Example |
|--------|-------------|---------|
| **Event Name** | Tournament title | "Weekly FGC Locals" |
| **Location** | Full address | "123 Main St, Los Angeles, CA 90210" |
| **Date** | Event date | "2025-10-15" |
| **Games** | Fighting games | "Street Fighter 6, Tekken 8" |
| **Type** | Event category | "Local", "Major", "Online" |
| **Registration** | Sign-up link | "https://example.com/register" |

### Data Loading Process

1. **CSV Export**: Google Sheets data exported as CSV
2. **CORS Handling**: Multiple proxy fallbacks for reliable access
3. **Data Parsing**: CSV parsed into structured event objects
4. **Address Extraction**: Locations prepared for geocoding
5. **Progressive Display**: Events shown as they become available

---

## 🔧 API Reference

### Geocoding Endpoints

#### `POST /api/geocode`
Batch geocode multiple addresses using database-first approach.

**Request Body:**
```json
{
    "addresses": [
        "123 Main St, Los Angeles, CA",
        "456 Oak Ave, New York, NY"
    ]
}
```

**Response:**
```json
{
    "results": [
        {
            "address": "123 Main St, Los Angeles, CA",
            "latitude": 34.0522,
            "longitude": -118.2437,
            "cached": true
        }
    ],
    "stats": {
        "total": 2,
        "cached": 1,
        "geocoded": 1,
        "failed": 0
    }
}
```

#### `GET /api/geocoding-stats`
Retrieve database cache statistics.

**Response:**
```json
{
    "total_entries": 1247,
    "successful_geocodes": 1156,
    "failed_geocodes": 91,
    "cache_hit_rate": 0.927,
    "last_updated": "2025-10-06T20:30:45.000Z"
}
```

#### `GET /api/test-geocoding`
Performance testing endpoint for geocoding system.

### Data Endpoints

#### `GET /api/sheets-proxy`
CORS proxy for Google Sheets access.

**Query Parameters:**
- `url`: Encoded Google Sheets CSV URL

#### `GET /api/health`
Server health check endpoint.

---

## 🛠️ Development Workflow

### Local Development Setup

1. **Clone Repository**
```bash
git clone <repository-url>
cd FGCmap
```

2. **Install Dependencies**
```bash
npm install
```

3. **Start Development Server**
```bash
npm start
```

4. **Access Application**
- Open `http://localhost:3000`
- Use "📊 Load Sheets" to fetch data

### Development Commands

```bash
# Start server with auto-reload
npm run dev

# View database statistics
curl http://localhost:3000/api/geocoding-stats

# Test geocoding performance
curl http://localhost:3000/api/test-geocoding
```

### Debugging Tools

#### **Browser Console Commands**
```javascript
// Monitor geocoding performance
window.getGeocodingStats()

// Clear event cache
window.clearEventCache()

// Force fresh data reload
window.loadFreshEvents()
```

#### **Server Logs**
The server provides detailed logging:
- 🌍 Geocoding new addresses
- ✅ Database cache hits
- 📊 Performance statistics
- ❌ Error handling

---

## 🐛 Troubleshooting

### Common Issues

#### **Slow Initial Loading**
- **Cause**: First-time geocoding of all addresses
- **Solution**: Wait for initial cache build (30+ seconds)
- **Prevention**: Database cache eliminates future delays

#### **CORS Errors**
- **Cause**: Google Sheets access blocked
- **Solution**: App uses multiple proxy fallbacks automatically
- **Manual Fix**: Update CORS proxy URLs in configuration

#### **Empty Events Display**
- **Cause**: Google Sheets data not accessible or malformed
- **Solution**: Verify spreadsheet is public and has correct format
- **Debug**: Check browser console for detailed error messages

#### **Database Errors**
- **Cause**: SQLite file permissions or corruption
- **Solution**: Delete `geocoding.db` file to regenerate
- **Prevention**: Ensure write permissions in project directory

### Performance Optimization

#### **Geocoding Rate Limits**
- **Issue**: Nominatim API rate limiting (1 req/sec)
- **Mitigation**: Database cache minimizes API usage
- **Alternative**: Consider premium geocoding services for high volume

#### **Memory Usage**
- **Monitor**: Large event datasets may impact memory
- **Optimize**: Implement pagination for 1000+ events
- **Cache**: Database offloads memory pressure

### Monitoring and Analytics

#### **Performance Tracking**
```javascript
// Monitor geocoding performance
console.time('geocoding');
await geocodeEventsWithDatabase(events);
console.timeEnd('geocoding');

// Database statistics
const stats = await fetch('/api/geocoding-stats').then(r => r.json());
console.log('Cache hit rate:', stats.cache_hit_rate);
```

#### **Error Tracking**
All errors are logged to console with context:
- Geocoding failures with specific addresses
- Network errors with retry information
- Database errors with recovery steps

---

## 🔄 Maintenance

### Regular Tasks

#### **Database Maintenance**
- Auto-cleanup removes entries >90 days old
- Monitor cache hit rates for optimization opportunities
- Backup database before major updates

#### **Dependency Updates**
```bash
# Check for updates
npm outdated

# Update dependencies
npm update

# Security audit
npm audit
```

#### **Performance Monitoring**
- Track initial load times
- Monitor cache hit rates
- Analyze geocoding success rates
- Review error logs for patterns

### Deployment Considerations

#### **Production Setup**
- Use production-grade Node.js hosting
- Ensure SQLite database persistence
- Configure proper error logging
- Set up monitoring and alerting

#### **Scaling**
- Consider database clustering for high traffic
- Implement CDN for static assets
- Use load balancing for multiple instances
- Monitor database size and performance

---

## 📝 Contributing Guidelines

### Code Standards
- Follow existing JavaScript patterns
- Add comprehensive comments
- Ensure mobile responsiveness
- Test across multiple browsers

### Documentation Updates
- Update this guide when adding features
- Include API documentation for new endpoints
- Provide examples and use cases
- Maintain troubleshooting section

### Testing Checklist
- [ ] Google Sheets data loading
- [ ] Geocoding database functionality
- [ ] Map display and interactions
- [ ] Filter and search features
- [ ] Mobile responsive design
- [ ] Error handling and recovery

---

**For additional support, please refer to the main README.md or open an issue on GitHub.**