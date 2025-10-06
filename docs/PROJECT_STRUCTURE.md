# 📁 Project Structure

This document provides an overview of the FGC Event Finder project organization.

## 🗂️ Root Directory

```
FGCmap/
├── 📄 README.md              # Main project documentation
├── 📄 LICENSE                # MIT License
├── 📄 package.json           # Node.js dependencies and scripts
├── 📄 package-lock.json      # Dependency lock file
├── 🚫 .gitignore            # Git ignore rules
├── 🌐 index.html            # Main application page
├── 🎨 styles.css            # Application styling
├── ⚙️ server.js             # Express server with API endpoints
├── 🗄️ geocoding-db.js       # SQLite database service
├── 📊 geocoding.db          # SQLite database file (auto-generated)
├── 📁 js/                   # Frontend JavaScript modules
├── 📁 docs/                 # Documentation files
└── 📁 node_modules/         # Dependencies (not in git)
```

## 📁 JavaScript Modules (`js/`)

```
js/
├── 🚀 app.js                # Main application logic and initialization
├── 📊 data.js               # Google Sheets integration and data management
├── 🗺️ map.js                # Leaflet map functionality and markers
├── 🔍 filters.js            # Search and filtering logic
└── 🎮 events.js             # Event display and interaction handlers
```

### Module Responsibilities

#### `app.js` - Application Core
- DOM initialization and event listeners
- UI state management
- Cache status indicators
- Google Sheets data loading controls
- Application lifecycle management

#### `data.js` - Data Management
- Google Sheets CSV integration
- Event data parsing and validation
- Geocoding coordination with database
- Cache management and statistics
- Export functions for browser use

#### `map.js` - Interactive Mapping
- Leaflet.js map initialization
- Custom marker creation and clustering
- Popup content and interactions
- Geolocation and map controls
- Performance optimizations for large datasets

#### `filters.js` - Search & Filter
- Advanced filtering logic
- Multi-criteria search functionality
- Real-time filter application
- Filter state management
- Event count and statistics

#### `events.js` - Event Display
- Event list rendering and updates
- Event detail views and interactions
- Sorting and pagination
- Event status indicators
- Mobile-responsive layouts

## 📁 Documentation (`docs/`)

```
docs/
├── 📚 DEVELOPER_GUIDE.md     # Comprehensive development documentation
├── 🗄️ DATABASE_GUIDE.md      # SQLite database implementation details
├── 🌍 GEOCODING_GUIDE.md     # Geocoding system documentation
├── ⚡ PERFORMANCE_GUIDE.md   # Performance optimization details
└── 🖥️ SERVER_README.md       # Server configuration and API documentation
```

## 🔧 Configuration Files

### `package.json`
```json
{
  "name": "fgc-event-finder",
  "version": "1.0.0",
  "description": "Fighting Game Community Event Finder Web App",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "express": "^4.18.2",
    "node-fetch": "^3.3.2",
    "sqlite3": "^5.1.7"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}
```

### `.gitignore`
Excludes:
- `node_modules/` - Dependencies
- `*.db` - Database files
- `.env*` - Environment variables
- IDE/OS specific files

## 🗄️ Database Structure

### SQLite Schema
```sql
-- Geocoding cache table
CREATE TABLE geocoding_cache (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    address TEXT UNIQUE NOT NULL,
    latitude REAL,
    longitude REAL,
    success INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Performance index
CREATE INDEX idx_address ON geocoding_cache(address);
```

## 🌐 API Structure

### REST Endpoints
```
/api/
├── geocode              # POST - Batch address geocoding
├── geocoding-stats      # GET - Database statistics
├── test-geocoding       # GET - Performance testing
└── sheets-proxy         # GET - Google Sheets CORS proxy
```

## 🎯 Data Flow

1. **Initialization**: `app.js` sets up UI and event listeners
2. **Data Loading**: `data.js` fetches from Google Sheets
3. **Event Processing**: Events parsed and displayed immediately
4. **Geocoding**: `geocoding-db.js` handles coordinate lookup/caching
5. **Map Display**: `map.js` renders events with available coordinates
6. **User Interaction**: `filters.js` and `events.js` handle user input
7. **Progressive Updates**: Map updates as geocoding completes

## 🚀 Development Workflow

1. **Setup**: Install dependencies with `npm install`
2. **Development**: Use `npm run dev` for auto-reload
3. **Testing**: Manual testing via browser at `localhost:3000`
4. **Production**: Use `npm start` for production server
5. **Debugging**: Browser console + server logs

## 📦 Dependencies

### Production Dependencies
- **express**: Web server framework
- **cors**: Cross-origin resource sharing
- **sqlite3**: Database engine
- **node-fetch**: HTTP client for geocoding APIs

### Development Dependencies
- **nodemon**: Auto-reload development server

### Frontend Libraries (CDN)
- **Leaflet.js**: Interactive mapping
- **Font Awesome**: Icons and UI elements

## 🔄 Build Process

This project uses a simple static file serving approach:
- No build step required
- All assets served directly
- ES6 modules for frontend code
- CommonJS for Node.js backend

## 📱 Responsive Design

The application is fully responsive with:
- Mobile-first CSS approach
- Flexible layouts using CSS Grid and Flexbox
- Touch-friendly interactions
- Optimized for all device sizes

---

**This structure provides separation of concerns, maintainability, and scalability for the FGC Event Finder application.**