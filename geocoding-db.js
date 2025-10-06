const sqlite3 = require('sqlite3').verbose();
const path = require('path');

class GeocodingDatabase {
    constructor() {
        this.dbPath = path.join(__dirname, 'geocoding.db');
        this.db = null;
        this.isReady = false;
    }

    // Initialize the database
    async init() {
        return new Promise((resolve, reject) => {
            this.db = new sqlite3.Database(this.dbPath, (err) => {
                if (err) {
                    console.error('Error opening database:', err);
                    reject(err);
                } else {
                    console.log('📊 SQLite database connected');
                    this.createTables().then(() => {
                        this.isReady = true;
                        resolve();
                    }).catch(reject);
                }
            });
        });
    }

    // Create necessary tables
    createTables() {
        return new Promise((resolve, reject) => {
            const createTableSQL = `
                CREATE TABLE IF NOT EXISTS geocoding_cache (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    address TEXT UNIQUE NOT NULL,
                    address_normalized TEXT NOT NULL,
                    latitude REAL,
                    longitude REAL,
                    display_name TEXT,
                    city TEXT,
                    state TEXT,
                    country TEXT,
                    success BOOLEAN DEFAULT 1,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
                );
                
                CREATE INDEX IF NOT EXISTS idx_address_normalized ON geocoding_cache(address_normalized);
                CREATE INDEX IF NOT EXISTS idx_coordinates ON geocoding_cache(latitude, longitude);
                CREATE INDEX IF NOT EXISTS idx_success ON geocoding_cache(success);
            `;

            this.db.exec(createTableSQL, (err) => {
                if (err) {
                    console.error('Error creating tables:', err);
                    reject(err);
                } else {
                    console.log('✅ Database tables initialized');
                    resolve();
                }
            });
        });
    }

    // Normalize address for consistent lookups
    normalizeAddress(address) {
        return address.toLowerCase()
            .replace(/[^\w\s,]/g, '') // Remove special chars except commas
            .replace(/\s+/g, ' ') // Normalize spaces
            .trim();
    }

    // Check if address exists in database
    async getCoordinates(address) {
        if (!this.isReady) return null;

        const normalizedAddress = this.normalizeAddress(address);
        
        return new Promise((resolve, reject) => {
            const sql = 'SELECT * FROM geocoding_cache WHERE address_normalized = ? ORDER BY updated_at DESC LIMIT 1';
            
            this.db.get(sql, [normalizedAddress], (err, row) => {
                if (err) {
                    reject(err);
                } else if (row) {
                    // Return cached result
                    if (row.success && row.latitude && row.longitude) {
                        resolve({
                            lat: row.latitude,
                            lng: row.longitude,
                            display_name: row.display_name,
                            city: row.city,
                            state: row.state,
                            country: row.country,
                            cached: true,
                            cached_at: row.updated_at
                        });
                    } else {
                        // Previous geocoding failed
                        resolve(null);
                    }
                } else {
                    // Not in cache
                    resolve(undefined);
                }
            });
        });
    }

    // Store geocoding result
    async storeCoordinates(address, result) {
        if (!this.isReady) return;

        const normalizedAddress = this.normalizeAddress(address);
        
        return new Promise((resolve, reject) => {
            const sql = `
                INSERT OR REPLACE INTO geocoding_cache 
                (address, address_normalized, latitude, longitude, display_name, city, state, country, success, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
            `;
            
            const params = [
                address,
                normalizedAddress,
                result ? result.lat : null,
                result ? result.lng : null,
                result ? result.display_name : null,
                result ? result.city : null,
                result ? result.state : null,
                result ? result.country : null,
                result ? 1 : 0
            ];
            
            this.db.run(sql, params, function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve(this.lastID);
                }
            });
        });
    }

    // Get database statistics
    async getStats() {
        if (!this.isReady) return null;

        return new Promise((resolve, reject) => {
            const sql = `
                SELECT 
                    COUNT(*) as total_entries,
                    COUNT(CASE WHEN success = 1 THEN 1 END) as successful_geocodes,
                    COUNT(CASE WHEN success = 0 THEN 1 END) as failed_geocodes,
                    MAX(updated_at) as last_updated
                FROM geocoding_cache
            `;
            
            this.db.get(sql, (err, row) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(row);
                }
            });
        });
    }

    // Bulk import coordinates (for pre-loading from spreadsheet)
    async bulkImport(events) {
        if (!this.isReady) return 0;
        
        let imported = 0;
        
        for (const event of events) {
            if (event.location?.address && event.location?.lat && event.location?.lng) {
                try {
                    await this.storeCoordinates(event.location.address, {
                        lat: event.location.lat,
                        lng: event.location.lng,
                        display_name: event.location.display_name || event.location.address,
                        city: event.location.city || '',
                        state: event.location.state || '',
                        country: event.location.country || ''
                    });
                    imported++;
                } catch (error) {
                    console.error('Error importing event:', event.name, error);
                }
            }
        }
        
        return imported;
    }

    // Clean old cache entries
    async cleanOldEntries(daysOld = 90) {
        if (!this.isReady) return 0;

        return new Promise((resolve, reject) => {
            const sql = 'DELETE FROM geocoding_cache WHERE updated_at < datetime("now", "-" || ? || " days")';
            
            this.db.run(sql, [daysOld], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve(this.changes);
                }
            });
        });
    }

    // Close database connection
    close() {
        if (this.db) {
            this.db.close((err) => {
                if (err) {
                    console.error('Error closing database:', err);
                } else {
                    console.log('📊 Database connection closed');
                }
            });
        }
    }
}

module.exports = GeocodingDatabase;