// Fighting Games Database
const FIGHTING_GAMES = {
    'street-fighter-6': {
        name: 'Street Fighter 6',
        abbr: 'SF6',
        color: '#FFD700'
    },
    'tekken-8': {
        name: 'Tekken 8',
        abbr: 'T8',
        color: '#FF4500'
    },
    'guilty-gear-strive': {
        name: 'Guilty Gear Strive',
        abbr: 'GGS',
        color: '#DC143C'
    },
    'mortal-kombat-1': {
        name: 'Mortal Kombat 1',
        abbr: 'MK1',
        color: '#8B0000'
    },
    'king-of-fighters-xv': {
        name: 'King of Fighters XV',
        abbr: 'KOFXV',
        color: '#4169E1'
    },
    'dragon-ball-fighterz': {
        name: 'Dragon Ball FighterZ',
        abbr: 'DBFZ',
        color: '#FF8C00'
    },
    'blazblue-central-fiction': {
        name: 'BlazBlue Central Fiction',
        abbr: 'BBCF',
        color: '#4B0082'
    },
    'under-night-in-birth': {
        name: 'Under Night In-Birth',
        abbr: 'UNI',
        color: '#9370DB'
    },
    'granblue-fantasy-versus': {
        name: 'Granblue Fantasy Versus',
        abbr: 'GBVS',
        color: '#20B2AA'
    },
    'melty-blood-type-lumina': {
        name: 'Melty Blood Type Lumina',
        abbr: 'MBTL',
        color: '#B22222'
    }
};

// Sample events data structure (will be replaced with Google Sheets API data)
const SAMPLE_EVENTS = [
    {
        id: 1,
        name: 'Wednesday Night Fights',
        location: {
            address: '123 Fight St, Los Angeles, CA',
            city: 'Los Angeles',
            state: 'CA',
            country: 'US',
            lat: 34.0522,
            lng: -118.2437
        },
        games: ['street-fighter-6', 'tekken-8', 'guilty-gear-strive'],
        frequency: 'weekly',
        day: 'wednesday',
        eventType: 'local',
        active: true,
        publicTransport: true,
        description: 'Weekly local tournament with multiple fighting games',
        website: 'https://example.com',
        organizer: 'LA FGC',
        entryFee: '$5',
        startTime: '7:00 PM'
    },
    {
        id: 2,
        name: 'Tokyo Tekken Tuesdays',
        location: {
            address: '456 Game Ave, Tokyo, Japan',
            city: 'Tokyo',
            state: 'Tokyo',
            country: 'JP',
            lat: 35.6762,
            lng: 139.6503
        },
        games: ['tekken-8'],
        frequency: 'weekly',
        day: 'tuesday',
        eventType: 'local',
        active: true,
        publicTransport: true,
        description: 'Tekken 8 focused weekly event in Shibuya',
        website: 'https://example.jp',
        organizer: 'Tokyo FGC',
        entryFee: '¥500',
        startTime: '7:30 PM'
    },
    {
        id: 3,
        name: 'EVO 2025',
        location: {
            address: 'Las Vegas Convention Center, Las Vegas, NV',
            city: 'Las Vegas',
            state: 'NV',
            country: 'US',
            lat: 36.1699,
            lng: -115.1398
        },
        games: ['street-fighter-6', 'tekken-8', 'guilty-gear-strive', 'mortal-kombat-1'],
        frequency: 'yearly',
        day: 'weekend',
        eventType: 'major',
        active: true,
        publicTransport: false,
        description: 'The world\'s largest fighting game tournament',
        website: 'https://evo.gg',
        organizer: 'EVO',
        entryFee: '$60',
        startTime: '10:00 AM'
    },
    {
        id: 4,
        name: 'London Locals',
        location: {
            address: '789 Fighter Rd, London, UK',
            city: 'London',
            state: 'England',
            country: 'UK',
            lat: 51.5074,
            lng: -0.1278
        },
        games: ['street-fighter-6', 'king-of-fighters-xv'],
        frequency: 'monthly',
        day: 'saturday',
        eventType: 'local',
        active: true,
        publicTransport: true,
        description: 'Monthly gathering for London FGC community',
        website: 'https://londonfgc.com',
        organizer: 'London FGC',
        entryFee: '£10',
        startTime: '2:00 PM'
    },
    {
        id: 5,
        name: 'Sydney Showdown Weekly',
        location: {
            address: '321 Combo St, Sydney, Australia',
            city: 'Sydney',
            state: 'NSW',
            country: 'AU',
            lat: -33.8688,
            lng: 151.2093
        },
        games: ['street-fighter-6', 'tekken-8', 'dragon-ball-fighterz'],
        frequency: 'weekly',
        day: 'friday',
        eventType: 'local',
        active: true,
        publicTransport: true,
        description: 'Australia\'s premier weekly fighting game event',
        website: 'https://sydneyshowdown.com.au',
        organizer: 'Sydney FGC',
        entryFee: 'AUD $15',
        startTime: '6:00 PM'
    }
];

// Google Sheets API configuration
const GOOGLE_SHEETS_CONFIG = {
    spreadsheetId: '1rJdulqidZY_Cdw1S30aLXMFWzttaelxIKyaK-_uZbuc',
    // CSV method with CORS proxy support
    csvUrl: 'https://docs.google.com/spreadsheets/d/1rJdulqidZY_Cdw1S30aLXMFWzttaelxIKyaK-_uZbuc/export?format=csv&gid=0',
    // CORS proxy alternatives (tried in order)
    corsProxies: [
        'https://api.allorigins.win/raw?url=',
        'https://cors-anywhere.herokuapp.com/',
        'https://thingproxy.freeboard.io/fetch/'
    ],
    useCSV: true, // ✅ ENABLED - Using CSV method
    // API method (for future use if needed)
    apiKey: 'YOUR_GOOGLE_SHEETS_API_KEY',
    range: 'Sheet1!A:Z'
};

// Global events array
let eventsData = [...SAMPLE_EVENTS];
let filteredEvents = [...SAMPLE_EVENTS];

// Cache configuration
const CACHE_CONFIG = {
    DURATION: 5 * 60 * 1000, // 5 minutes in milliseconds
    KEY_EVENTS: 'fgc-events-cache',
    KEY_TIMESTAMP: 'fgc-events-cache-time',
    KEY_VERSION: 'fgc-events-cache-version',
    VERSION: '1.0' // Update this when data structure changes
};

// Function to load events with intelligent caching
async function loadEventsFromGoogleSheets() {
    console.log('Loading events with caching...');
    
    try {
        // Check if we have valid cached data
        const cachedData = getCachedEvents();
        if (cachedData) {
            console.log(`Using cached events data (${cachedData.length} events)`);
            eventsData = cachedData;
            filteredEvents = [...cachedData];
            
            // Load fresh data in background if cache is getting old
            const cacheAge = getCacheAge();
            if (cacheAge > CACHE_CONFIG.DURATION * 0.8) { // Refresh when 80% of cache duration has passed
                console.log('Cache is getting old, refreshing in background...');
                loadFreshEventsInBackground();
            }
            
            return cachedData;
        }
        
        // No valid cache, load fresh data
        console.log('No valid cache found, loading fresh data...');
        return await loadFreshEvents();
        
    } catch (error) {
        console.error('Error in cached loading:', error);
        
        // Try to use any available cached data, even if expired
        const expiredCache = getExpiredCachedEvents();
        if (expiredCache) {
            console.log('Using expired cached data as fallback');
            eventsData = expiredCache;
            filteredEvents = [...expiredCache];
            return expiredCache;
        }
        
        // Final fallback to sample data
        console.log('Falling back to sample data');
        eventsData = [...SAMPLE_EVENTS];
        filteredEvents = [...SAMPLE_EVENTS];
        return SAMPLE_EVENTS;
    }
}

// Load fresh events from Google Sheets
async function loadFreshEvents() {
    let data;
    
        if (GOOGLE_SHEETS_CONFIG.useCSV) {
        // Method 1: Use public CSV export with CORS proxy fallback
        console.log('Fetching fresh data from Google Sheets CSV...');
        
        let csvText = null;
        let lastError = null;
        
        // Try direct access first
        try {
            console.log('Trying direct access to CSV...');
            const response = await fetch(GOOGLE_SHEETS_CONFIG.csvUrl);
            if (response.ok) {
                csvText = await response.text();
                console.log('✅ Direct access successful');
            } else {
                throw new Error(`Direct access failed: ${response.status}`);
            }
        } catch (directError) {
            console.log('❌ Direct access failed:', directError.message);
            lastError = directError;
            
            // Try CORS proxies
            for (let i = 0; i < GOOGLE_SHEETS_CONFIG.corsProxies.length; i++) {
                const proxy = GOOGLE_SHEETS_CONFIG.corsProxies[i];
                const proxyUrl = proxy + encodeURIComponent(GOOGLE_SHEETS_CONFIG.csvUrl);
                
                try {
                    console.log(`Trying CORS proxy ${i + 1}: ${proxy}`);
                    const response = await fetch(proxyUrl);
                    if (response.ok) {
                        csvText = await response.text();
                        console.log(`✅ CORS proxy ${i + 1} successful`);
                        break;
                    } else {
                        throw new Error(`Proxy ${i + 1} failed: ${response.status}`);
                    }
                } catch (proxyError) {
                    console.log(`❌ CORS proxy ${i + 1} failed:`, proxyError.message);
                    lastError = proxyError;
                }
            }
        }
        
        if (!csvText) {
            throw new Error(`All access methods failed. Last error: ${lastError.message}`);
        }
        
        console.log('Raw CSV text length:', csvText.length);
        console.log('First 500 characters of CSV:', csvText.substring(0, 500));
        
        const csvRows = parseCSV(csvText);
        console.log('Parsed CSV rows:', csvRows.length);
        console.log('CSV Headers:', csvRows[0]);
        console.log('First few data rows:', csvRows.slice(1, 3));
        
        if (csvRows.length === 0) {
            throw new Error('No data returned from Google Sheets CSV');
        }
        
        // Parse CSV data into event objects
        const events = parseSheetData(csvRows);
        console.log('Parsed events:', events.length);
        console.log('First parsed event:', events[0]);
        
        // Update global variables immediately (don't wait for geocoding)
        eventsData = events;
        filteredEvents = [...events];
        
        // Show events that already have coordinates immediately
        const eventsWithCoords = events.filter(event => 
            event.location.lat && event.location.lng && 
            !isNaN(event.location.lat) && !isNaN(event.location.lng)
        );
        
        const eventsNeedingGeocode = events.filter(event => 
            (!event.location.lat || !event.location.lng || 
             isNaN(event.location.lat) || isNaN(event.location.lng)) &&
            event.location.address && event.location.address.trim().length > 0
        );
        
        // Show immediate results
        if (eventsWithCoords.length > 0) {
            console.log(`� Showing ${eventsWithCoords.length} events immediately`);
            setTimeout(() => {
                if (typeof updateMapDisplay === 'function') {
                    updateMapDisplay(eventsWithCoords);
                }
                if (typeof applyFilters === 'function') {
                    applyFilters();
                }
            }, 100);
        }
        
        // Start ultra-fast database geocoding if needed
        if (eventsNeedingGeocode.length > 0) {
            console.log(`⚡ Starting ultra-fast database geocoding for ${eventsNeedingGeocode.length} events...`);
            
            // Use database-powered geocoding (much faster!)
            geocodeEventsWithDatabase(events, {
                progressiveUpdates: true,
                updateCallback: (updatedEvents) => {
                    // Update displays as geocoding progresses
                    if (typeof updateMapDisplay === 'function') {
                        updateMapDisplay(updatedEvents);
                    }
                    if (typeof applyFilters === 'function') {
                        applyFilters();
                    }
                }
            }).then(() => {
                console.log('✅ Ultra-fast database geocoding completed');
                // Final cache update with geocoded coordinates
                cacheEvents(events);
            }).catch(error => {
                console.error('Database geocoding error:', error);
                // Fallback to old method
                console.log('🔄 Falling back to client-side geocoding...');
                return geocodeEvents(events, { progressiveUpdates: true });
            });
        } else {
            console.log('✅ All events already have coordinates');
            updateGeocodingStatus('All events have coordinates', false);
        }
        
        // Cache the fresh data (now with coordinates)
        cacheEvents(events);
        
        // Update global variables
        eventsData = events;
        filteredEvents = [...events];
        
        console.log(`Loaded and cached ${events.length} fresh events from CSV`);
        return events;    } else {
        // Method 2: Use Google Sheets API (requires API key)
        const url = `https://sheets.googleapis.com/v4/spreadsheets/${GOOGLE_SHEETS_CONFIG.spreadsheetId}/values/${GOOGLE_SHEETS_CONFIG.range}?key=${GOOGLE_SHEETS_CONFIG.apiKey}`;
        
        console.log('Fetching fresh data from Google Sheets API...');
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        data = await response.json();
        
        if (!data.values || data.values.length === 0) {
            throw new Error('No data returned from Google Sheets API');
        }
        
        // Parse the spreadsheet data into event objects
        const events = parseSheetData(data.values);
        
        // Geocode events that don't have coordinates
        const eventsNeedingGeocode = events.filter(event => 
            !event.location.lat || !event.location.lng
        );
        
        if (eventsNeedingGeocode.length > 0) {
            console.log(`🗺️ Found ${eventsNeedingGeocode.length} events needing geocoding...`);
            if (typeof updateCacheIndicator === 'function') {
                updateCacheIndicator('loading', `Geocoding ${eventsNeedingGeocode.length} addresses...`);
            }
            
            await geocodeEvents(events);
            console.log('✅ Geocoding completed');
        } else {
            console.log('✅ All events already have coordinates');
        }
        
        // Cache the fresh data (now with coordinates)
        cacheEvents(events);
        
        // Update global variables
        eventsData = events;
        filteredEvents = [...events];
        
        console.log(`Loaded and cached ${events.length} fresh events from API`);
        return events;
    }
}

// Parse CSV text into rows array
function parseCSV(csvText) {
    const rows = [];
    const lines = csvText.split('\n');
    
    for (let line of lines) {
        if (line.trim()) {
            // Enhanced CSV parsing - handles quotes and commas inside fields
            const row = [];
            let current = '';
            let inQuotes = false;
            
            for (let i = 0; i < line.length; i++) {
                const char = line[i];
                
                if (char === '"') {
                    if (inQuotes && line[i + 1] === '"') {
                        // Handle escaped quotes
                        current += '"';
                        i++; // Skip next quote
                    } else {
                        inQuotes = !inQuotes;
                    }
                } else if (char === ',' && !inQuotes) {
                    row.push(current.trim());
                    current = '';
                } else {
                    current += char;
                }
            }
            
            // Add the last field
            row.push(current.trim());
            rows.push(row);
        }
    }
    
    return rows;
}

// Parse spreadsheet data into event objects
function parseSheetData(rows) {
    const headers = rows[0];
    console.log('=== PARSING DEBUG ===');
    console.log('Headers found:', headers);
    console.log('Number of data rows:', rows.length - 1);
    
    return rows.slice(1).map((row, index) => {
        const event = { 
            id: index + 1,
            // Set default values
            name: '',
            location: { address: '', city: '', state: '', country: '', lat: 0, lng: 0 },
            games: [],
            frequency: '',
            day: '',
            eventType: '',
            active: true,
            publicTransport: false,
            description: '',
            website: '',
            organizer: ''
        };
        
        headers.forEach((header, colIndex) => {
            const value = row[colIndex] || '';
            const headerLower = header.toLowerCase().trim();
            
            // Debug each column mapping
            if (index === 0) { // Only log for first row to avoid spam
                console.log(`Column "${header}" (${headerLower}) = "${value}"`);
            }
            
            // Map spreadsheet columns to event properties
            switch (headerLower) {
                case 'name':
                case 'event name':
                case 'eventname':
                case 'title':
                    event.name = value;
                    break;
                case 'address':
                case 'location':
                case 'venue':
                case 'place':
                case 'where':
                    event.location.address = value;
                    // Try to parse city, state from address
                    const addressParts = value.split(',');
                    if (addressParts.length >= 2) {
                        event.location.city = addressParts[addressParts.length - 2].trim();
                        event.location.state = addressParts[addressParts.length - 1].trim();
                    }
                    break;
                case 'city':
                    event.location.city = value;
                    break;
                case 'state':
                case 'province':
                    event.location.state = value;
                    break;
                case 'country':
                    event.location.country = value.toUpperCase();
                    break;
                case 'latitude':
                case 'lat':
                    event.location.lat = parseFloat(value) || 0;
                    break;
                case 'longitude':
                case 'lng':
                case 'lon':
                    event.location.lng = parseFloat(value) || 0;
                    break;
                case 'games':
                case 'game':
                case 'titles':
                case 'fighting games':
                    if (value) {
                        // Handle various separators: comma, semicolon, pipe, newline
                        const separators = /[,;|\n]/;
                        event.games = value.split(separators).map(game => 
                            game.trim().toLowerCase().replace(/\s+/g, '-')
                        ).filter(game => game.length > 0);
                    }
                    break;
                case 'frequency':
                    event.frequency = value.toLowerCase();
                    break;
                case 'day':
                case 'days':
                    event.day = value.toLowerCase();
                    break;
                case 'type':
                case 'event type':
                    event.eventType = value.toLowerCase();
                    break;
                case 'active':
                    event.active = ['yes', 'true', '1', 'active'].includes(value.toLowerCase());
                    break;
                case 'public transport':
                case 'public transportation':
                case 'transit':
                    event.publicTransport = ['yes', 'true', '1'].includes(value.toLowerCase());
                    break;
                case 'description':
                    event.description = value;
                    break;
                case 'website':
                case 'url':
                    event.website = value;
                    break;
                case 'organizer':
                case 'host':
                    event.organizer = value;
                    break;
                case 'entry fee':
                case 'fee':
                    event.entryFee = value;
                    break;
                case 'start time':
                case 'time':
                    event.startTime = value;
                    break;
                default:
                    // Store additional columns in a custom field
                    if (value && !event.custom) event.custom = {};
                    if (value) event.custom[header.toLowerCase()] = value;
                    break;
            }
        });
        
        // Debug the final parsed event
        if (index === 0) {
            console.log('First parsed event result:', event);
        }
        
        return event;
    }).filter(event => {
        // Filter out events with no name (likely empty rows)
        return event.name && event.name.trim().length > 0;
    });
}

// Geocoding configuration
const GEOCODING_CONFIG = {
    CACHE_DURATION: 30 * 24 * 60 * 60 * 1000, // 30 days in milliseconds
    KEY_GEOCODE_CACHE: 'fgc-geocode-cache',
    KEY_GEOCODE_TIMESTAMP: 'fgc-geocode-timestamp',
    NOMINATIM_URL: 'https://nominatim.openstreetmap.org/search',
    PARALLEL_REQUESTS: 3, // Process 3 addresses simultaneously
    DELAY_BETWEEN_BATCHES: 500, // 500ms delay between batches (not individual requests)
    PROGRESSIVE_UPDATE_SIZE: 5 // Update map every 5 geocoded events
};

// Fast geocode a single address using Nominatim
async function geocodeAddress(address) {
    if (!address || address.trim().length === 0) {
        return null;
    }
    
    // Check cache first
    const cached = getGeocodingCache();
    const cacheKey = address.toLowerCase().trim();
    
    if (cached[cacheKey]) {
        // Silent cache hit - no logging to reduce noise
        return cached[cacheKey];
    }
    
    try {
        // Optimized URL with minimal required parameters for speed
        const url = `${GEOCODING_CONFIG.NOMINATIM_URL}?format=json&addressdetails=1&limit=1&q=${encodeURIComponent(address)}`;
        
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
        
        const response = await fetch(url, { 
            signal: controller.signal,
            headers: {
                'User-Agent': 'FGC-Event-Finder/1.0'
            }
        });
        
        clearTimeout(timeoutId);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        
        const results = await response.json();
        
        if (results && results.length > 0) {
            const location = results[0];
            
            // Validate coordinates
            const lat = parseFloat(location.lat);
            const lng = parseFloat(location.lon);
            
            if (isNaN(lat) || isNaN(lng)) {
                throw new Error('Invalid coordinates returned');
            }
            
            const coordinates = {
                lat,
                lng,
                display_name: location.display_name,
                country: location.address?.country || '',
                city: location.address?.city || location.address?.town || location.address?.village || '',
                state: location.address?.state || location.address?.province || '',
                cached_at: Date.now()
            };
            
            // Cache the result
            cached[cacheKey] = coordinates;
            saveGeocodingCache(cached);
            
            return coordinates;
        } else {
            // Cache null result to avoid repeated failed requests
            cached[cacheKey] = null;
            saveGeocodingCache(cached);
            return null;
        }
        
    } catch (error) {
        if (error.name === 'AbortError') {
            console.warn(`⏰ Geocoding timeout for: ${address}`);
        } else {
            console.warn(`❌ Geocoding failed for: ${address.substring(0, 50)}...`);
        }
        return null;
    }
}

// Fast parallel geocoding with progressive updates
async function geocodeEvents(events, options = {}) {
    console.log('� Starting FAST parallel geocoding...');
    
    const { 
        progressiveUpdates = true,
        maxParallel = GEOCODING_CONFIG.PARALLEL_REQUESTS,
        updateCallback = null 
    } = options;
    
    // First, show all events that already have coordinates
    const eventsWithCoords = events.filter(event => 
        event.location.lat && event.location.lng && 
        !isNaN(event.location.lat) && !isNaN(event.location.lng)
    );
    
    if (eventsWithCoords.length > 0) {
        console.log(`📍 Displaying ${eventsWithCoords.length} events that already have coordinates`);
        if (updateCallback) updateCallback(eventsWithCoords);
        else if (typeof updateMapDisplay === 'function') {
            updateMapDisplay(eventsWithCoords);
        }
    }
    
    // Filter events that need geocoding
    const eventsToGeocode = events.filter(event => 
        (!event.location.lat || !event.location.lng || 
         isNaN(event.location.lat) || isNaN(event.location.lng)) &&
        event.location.address && event.location.address.trim().length > 0
    );
    
    if (eventsToGeocode.length === 0) {
        console.log('✅ No events need geocoding');
        updateGeocodingStatus('All events have coordinates', false);
        return events;
    }
    
    console.log(`🗺️ Need to geocode ${eventsToGeocode.length} events`);
    updateGeocodingStatus(`Geocoding ${eventsToGeocode.length} addresses...`, true);
    
    let geocodedCount = 0;
    let errorCount = 0;
    const results = [];
    
    // Process in parallel batches
    for (let i = 0; i < eventsToGeocode.length; i += maxParallel) {
        const batch = eventsToGeocode.slice(i, i + maxParallel);
        
        console.log(`🔄 Processing batch ${Math.floor(i/maxParallel) + 1}/${Math.ceil(eventsToGeocode.length/maxParallel)}`);
        
        // Geocode batch in parallel
        const batchPromises = batch.map(async (event) => {
            try {
                const coordinates = await geocodeAddress(event.location.address);
                if (coordinates) {
                    // Update event with geocoded coordinates
                    event.location.lat = coordinates.lat;
                    event.location.lng = coordinates.lng;
                    event.location.display_name = coordinates.display_name;
                    
                    // Update location details if not set
                    if (!event.location.city && coordinates.city) {
                        event.location.city = coordinates.city;
                    }
                    if (!event.location.state && coordinates.state) {
                        event.location.state = coordinates.state;
                    }
                    if (!event.location.country && coordinates.country) {
                        event.location.country = coordinates.country;
                    }
                    
                    console.log(`✅ Geocoded "${event.name}"`);
                    return { success: true, event };
                } else {
                    console.warn(`❌ Failed to geocode "${event.name}"`);
                    return { success: false, event };
                }
            } catch (error) {
                console.error(`❌ Error geocoding "${event.name}":`, error);
                return { success: false, event };
            }
        });
        
        // Wait for batch completion
        const batchResults = await Promise.all(batchPromises);
        
        // Process results
        batchResults.forEach(result => {
            if (result.success) {
                geocodedCount++;
                results.push(result.event);
            } else {
                errorCount++;
            }
        });
        
        // Progressive update - show newly geocoded events on map
        if (progressiveUpdates && results.length >= GEOCODING_CONFIG.PROGRESSIVE_UPDATE_SIZE) {
            const allEventsWithCoords = events.filter(event => 
                event.location.lat && event.location.lng && 
                !isNaN(event.location.lat) && !isNaN(event.location.lng)
            );
            
            console.log(`🔄 Progressive update: ${allEventsWithCoords.length} events now have coordinates`);
            
            if (updateCallback) updateCallback(allEventsWithCoords);
            else if (typeof updateMapDisplay === 'function') {
                updateMapDisplay(allEventsWithCoords);
            }
        }
        
        // Update status
        const progress = Math.min(i + maxParallel, eventsToGeocode.length);
        updateGeocodingStatus(
            `Geocoded ${geocodedCount}/${eventsToGeocode.length} addresses...`, 
            true
        );
        
        // Respectful delay between batches (not individual requests)
        if (i + maxParallel < eventsToGeocode.length) {
            await new Promise(resolve => setTimeout(resolve, GEOCODING_CONFIG.DELAY_BETWEEN_BATCHES));
        }
    }
    
    // Final update with all events
    const finalEventsWithCoords = events.filter(event => 
        event.location.lat && event.location.lng && 
        !isNaN(event.location.lat) && !isNaN(event.location.lng)
    );
    
    console.log('🏁 Fast geocoding complete!');
    console.log(`✅ Successfully geocoded: ${geocodedCount}`);
    console.log(`❌ Failed to geocode: ${errorCount}`);
    console.log(`📍 Total events with coordinates: ${finalEventsWithCoords.length}`);
    
    updateGeocodingStatus(`✅ Geocoded ${geocodedCount} addresses`, false);
    
    // Final map update
    if (updateCallback) updateCallback(finalEventsWithCoords);
    else if (typeof updateMapDisplay === 'function') {
        updateMapDisplay(finalEventsWithCoords);
    }
    
    return events;
}

// Geocoding cache management
function getGeocodingCache() {
    try {
        const cached = localStorage.getItem(GEOCODING_CONFIG.KEY_GEOCODE_CACHE);
        return cached ? JSON.parse(cached) : {};
    } catch (error) {
        console.error('Error reading geocoding cache:', error);
        return {};
    }
}

// Optimized cache saving with batching
let pendingCacheUpdates = {};
let cacheUpdateTimer = null;

function saveGeocodingCache(cache) {
    // Batch cache updates to avoid excessive localStorage writes
    Object.assign(pendingCacheUpdates, cache);
    
    if (cacheUpdateTimer) {
        clearTimeout(cacheUpdateTimer);
    }
    
    cacheUpdateTimer = setTimeout(() => {
        try {
            const existingCache = getGeocodingCache();
            const mergedCache = { ...existingCache, ...pendingCacheUpdates };
            
            localStorage.setItem(GEOCODING_CONFIG.KEY_GEOCODE_CACHE, JSON.stringify(mergedCache));
            localStorage.setItem(GEOCODING_CONFIG.KEY_GEOCODE_TIMESTAMP, Date.now().toString());
            
            pendingCacheUpdates = {};
        } catch (error) {
            console.error('Error saving geocoding cache:', error);
            // Clear old cache if storage is full
            if (error.name === 'QuotaExceededError') {
                clearGeocodingCache();
                // Retry with just new updates
                try {
                    localStorage.setItem(GEOCODING_CONFIG.KEY_GEOCODE_CACHE, JSON.stringify(pendingCacheUpdates));
                    localStorage.setItem(GEOCODING_CONFIG.KEY_GEOCODE_TIMESTAMP, Date.now().toString());
                } catch (retryError) {
                    console.error('Failed to save even minimal cache:', retryError);
                }
            }
        }
    }, 1000); // Batch updates every 1 second
}

function clearGeocodingCache() {
    try {
        localStorage.removeItem(GEOCODING_CONFIG.KEY_GEOCODE_CACHE);
        localStorage.removeItem(GEOCODING_CONFIG.KEY_GEOCODE_TIMESTAMP);
        console.log('Geocoding cache cleared');
    } catch (error) {
        console.error('Error clearing geocoding cache:', error);
    }
}

// Get geocoding cache statistics with performance info
function getGeocodingStats() {
    const cache = getGeocodingCache();
    const timestamp = localStorage.getItem(GEOCODING_CONFIG.KEY_GEOCODE_TIMESTAMP);
    const totalEntries = Object.keys(cache).length;
    const validEntries = Object.values(cache).filter(entry => entry && entry.lat).length;
    const nullEntries = Object.values(cache).filter(entry => entry === null).length;
    
    return {
        entries: totalEntries,
        validCoordinates: validEntries,
        failedAddresses: nullEntries,
        cacheHitRate: totalEntries > 0 ? ((validEntries / totalEntries) * 100).toFixed(1) + '%' : '0%',
        lastUpdated: timestamp ? new Date(parseInt(timestamp)) : null,
        cacheSize: JSON.stringify(cache).length,
        cacheSizeKB: (JSON.stringify(cache).length / 1024).toFixed(1) + ' KB'
    };
}

// Performance monitoring
let geocodingStartTime = null;
let geocodingStats = {
    totalRequests: 0,
    cacheHits: 0,
    apiCalls: 0,
    failures: 0
};

function startGeocodingPerformanceMonitoring() {
    geocodingStartTime = Date.now();
    geocodingStats = { totalRequests: 0, cacheHits: 0, apiCalls: 0, failures: 0 };
}

function logGeocodingPerformance() {
    if (!geocodingStartTime) return;
    
    const duration = Date.now() - geocodingStartTime;
    const stats = geocodingStats;
    
    console.log('📊 Geocoding Performance Report:');
    console.log(`⏱️ Total time: ${(duration / 1000).toFixed(1)}s`);
    console.log(`🔄 Total requests: ${stats.totalRequests}`);
    console.log(`💾 Cache hits: ${stats.cacheHits} (${((stats.cacheHits / stats.totalRequests) * 100).toFixed(1)}%)`);
    console.log(`🌐 API calls: ${stats.apiCalls}`);
    console.log(`❌ Failures: ${stats.failures}`);
    console.log(`⚡ Avg speed: ${stats.apiCalls > 0 ? (stats.apiCalls / (duration / 1000)).toFixed(1) : 0} req/sec`);
}

// Cache management functions
function getCachedEvents() {
    try {
        const cached = localStorage.getItem(CACHE_CONFIG.KEY_EVENTS);
        const timestamp = localStorage.getItem(CACHE_CONFIG.KEY_TIMESTAMP);
        const version = localStorage.getItem(CACHE_CONFIG.KEY_VERSION);
        
        if (!cached || !timestamp || version !== CACHE_CONFIG.VERSION) {
            return null;
        }
        
        const age = Date.now() - parseInt(timestamp);
        if (age > CACHE_CONFIG.DURATION) {
            return null;
        }
        
        return JSON.parse(cached);
    } catch (error) {
        console.error('Error reading cache:', error);
        return null;
    }
}

function getExpiredCachedEvents() {
    try {
        const cached = localStorage.getItem(CACHE_CONFIG.KEY_EVENTS);
        const version = localStorage.getItem(CACHE_CONFIG.KEY_VERSION);
        
        if (cached && version === CACHE_CONFIG.VERSION) {
            return JSON.parse(cached);
        }
        return null;
    } catch (error) {
        console.error('Error reading expired cache:', error);
        return null;
    }
}

function getCacheAge() {
    try {
        const timestamp = localStorage.getItem(CACHE_CONFIG.KEY_TIMESTAMP);
        if (!timestamp) return Infinity;
        return Date.now() - parseInt(timestamp);
    } catch (error) {
        return Infinity;
    }
}

function cacheEvents(events) {
    try {
        localStorage.setItem(CACHE_CONFIG.KEY_EVENTS, JSON.stringify(events));
        localStorage.setItem(CACHE_CONFIG.KEY_TIMESTAMP, Date.now().toString());
        localStorage.setItem(CACHE_CONFIG.KEY_VERSION, CACHE_CONFIG.VERSION);
        console.log(`Cached ${events.length} events`);
    } catch (error) {
        console.error('Error caching events:', error);
        // Clear cache if storage is full
        if (error.name === 'QuotaExceededError') {
            clearEventCache();
        }
    }
}

function clearEventCache() {
    try {
        localStorage.removeItem(CACHE_CONFIG.KEY_EVENTS);
        localStorage.removeItem(CACHE_CONFIG.KEY_TIMESTAMP);
        localStorage.removeItem(CACHE_CONFIG.KEY_VERSION);
        console.log('Event cache cleared');
    } catch (error) {
        console.error('Error clearing cache:', error);
    }
}

// Load fresh events in background (non-blocking)
async function loadFreshEventsInBackground() {
    try {
        const freshEvents = await loadFreshEvents();
        
        // Update the display if the data has changed
        if (JSON.stringify(freshEvents) !== JSON.stringify(eventsData)) {
            console.log('Background refresh found new data, updating display...');
            eventsData = freshEvents;
            filteredEvents = [...freshEvents];
            
            // Re-apply current filters to new data
            if (typeof applyFilters === 'function') {
                applyFilters();
            }
            
            // Update map if it exists
            if (typeof updateMapDisplay === 'function') {
                updateMapDisplay(filteredEvents);
            }
        }
    } catch (error) {
        console.log('Background refresh failed (this is OK):', error.message);
    }
}

// Manual cache refresh function
window.refreshEventData = async function() {
    console.log('Manually refreshing event data...');
    clearEventCache();
    
    try {
        const events = await loadFreshEvents();
        
        // Update display
        if (typeof applyFilters === 'function') {
            applyFilters();
        }
        
        console.log('Manual refresh completed successfully');
        return events;
    } catch (error) {
        console.error('Manual refresh failed:', error);
        throw error;
    }
};

// Update geocoding status indicator
function updateGeocodingStatus(message, isActive = false) {
    const statusElement = document.getElementById('geocoding-status');
    if (statusElement) {
        statusElement.textContent = message;
        if (isActive) {
            statusElement.classList.add('active');
        } else {
            statusElement.classList.remove('active');
            // Clear after 3 seconds
            setTimeout(() => {
                statusElement.textContent = '';
            }, 3000);
        }
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        FIGHTING_GAMES,
        SAMPLE_EVENTS,
        GOOGLE_SHEETS_CONFIG,
        eventsData,
        filteredEvents,
        loadEventsFromGoogleSheets,
        geocodeEvents,
        geocodeAddress,
        getGeocodingStats,
        clearGeocodingCache
    };
}

// Ultra-fast database-powered geocoding
async function geocodeEventsWithDatabase(events, options = {}) {
    console.log('⚡ Starting ULTRA-FAST database geocoding...');
    
    const { 
        progressiveUpdates = true,
        batchSize = 25,
        updateCallback = null 
    } = options;
    
    // Show events with coordinates immediately
    const eventsWithCoords = events.filter(event => 
        event.location.lat && event.location.lng && 
        !isNaN(event.location.lat) && !isNaN(event.location.lng)
    );
    
    if (eventsWithCoords.length > 0) {
        console.log(`📍 Displaying ${eventsWithCoords.length} events immediately`);
        if (updateCallback) updateCallback(eventsWithCoords);
    }
    
    // Get addresses that need geocoding
    const eventsToGeocode = events.filter(event => 
        (!event.location.lat || !event.location.lng || 
         isNaN(event.location.lat) || isNaN(event.location.lng)) &&
        event.location.address && event.location.address.trim().length > 0
    );
    
    if (eventsToGeocode.length === 0) {
        console.log('✅ No events need geocoding');
        updateGeocodingStatus('All events have coordinates', false);
        return events;
    }
    
    console.log(`🗺️ Geocoding ${eventsToGeocode.length} events with database...`);
    updateGeocodingStatus(`Ultra-fast geocoding ${eventsToGeocode.length} addresses...`, true);
    
    let processedCount = 0;
    let geocodedCount = 0;
    
    // Process in batches
    for (let i = 0; i < eventsToGeocode.length; i += batchSize) {
        const batch = eventsToGeocode.slice(i, i + batchSize);
        const addresses = batch.map(event => event.location.address);
        
        console.log(`🔄 Processing batch ${Math.floor(i/batchSize) + 1}/${Math.ceil(eventsToGeocode.length/batchSize)} (${addresses.length} addresses)`);
        
        try {
            // Call our ultra-fast geocoding API
            const response = await fetch('/api/geocode', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ addresses })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            
            // Update events with results
            batch.forEach((event, index) => {
                const result = data.results[index];
                processedCount++;
                
                if (result.success && result.coordinates) {
                    event.location.lat = result.coordinates.lat;
                    event.location.lng = result.coordinates.lng;
                    event.location.display_name = result.coordinates.display_name;
                    
                    if (!event.location.city && result.coordinates.city) {
                        event.location.city = result.coordinates.city;
                    }
                    if (!event.location.state && result.coordinates.state) {
                        event.location.state = result.coordinates.state;
                    }
                    if (!event.location.country && result.coordinates.country) {
                        event.location.country = result.coordinates.country;
                    }
                    
                    geocodedCount++;
                    console.log(`✅ ${result.source === 'database' ? '💾' : '🌍'} Geocoded "${event.name}"`);
                } else {
                    console.warn(`❌ Failed to geocode "${event.name}"`);
                }
            });
            
            // Progressive update
            if (progressiveUpdates) {
                const allEventsWithCoords = events.filter(event => 
                    event.location.lat && event.location.lng && 
                    !isNaN(event.location.lat) && !isNaN(event.location.lng)
                );
                
                console.log(`🔄 Progressive update: ${allEventsWithCoords.length} events now plotted`);
                
                if (updateCallback) updateCallback(allEventsWithCoords);
                
                // Update status
                updateGeocodingStatus(
                    `⚡ Geocoded ${geocodedCount}/${eventsToGeocode.length} addresses (${data.summary.successful}/${data.summary.total} in this batch)`,
                    true
                );
            }
            
        } catch (error) {
            console.error(`Database geocoding batch error:`, error);
            
            // Individual fallback for this batch
            for (const event of batch) {
                console.warn(`⚠️ Could not geocode "${event.name}" via database`);
            }
        }
        
        // Very small delay between batches (database is fast!)
        if (i + batchSize < eventsToGeocode.length) {
            await new Promise(resolve => setTimeout(resolve, 100));
        }
    }
    
    const finalEventsWithCoords = events.filter(event => 
        event.location.lat && event.location.lng && 
        !isNaN(event.location.lat) && !isNaN(event.location.lng)
    );
    
    console.log('🏁 Ultra-fast database geocoding complete!');
    console.log(`⚡ Successfully geocoded: ${geocodedCount}/${eventsToGeocode.length}`);
    console.log(`📍 Total events with coordinates: ${finalEventsWithCoords.length}/${events.length}`);
    
    updateGeocodingStatus(`⚡ Database geocoding complete: ${geocodedCount} addresses`, false);
    
    // Final update
    if (updateCallback) updateCallback(finalEventsWithCoords);
    
    return events;
}

// Export functions for browser use
if (typeof window !== 'undefined') {
    window.geocodeEvents = geocodeEvents;
    window.geocodeEventsWithDatabase = geocodeEventsWithDatabase;
    window.geocodeAddress = geocodeAddress;
    window.getGeocodingStats = getGeocodingStats;
    window.clearGeocodingCache = clearGeocodingCache;
    window.updateGeocodingStatus = updateGeocodingStatus;
    window.loadFreshEvents = loadFreshEvents;
    window.clearEventCache = clearEventCache;
    window.refreshEventData = refreshEventData;
}