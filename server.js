/**
 * FGC Event Finder - Express Server
 * 
 * High-performance Node.js server providing:
 * - SQLite-powered geocoding with ultra-fast caching
 * - Google Sheets CORS proxy for data access
 * - RESTful API endpoints for frontend integration
 * - Static file serving for the web application
 * 
 * Features:
 * - Database-first geocoding strategy
 * - Batch processing for optimal performance
 * - Real-time performance monitoring
 * - Intelligent caching with automatic cleanup
 * 
 * @author FGC Event Finder Team
 * @version 1.0.0
 * @license MIT
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const GeocodingDatabase = require('./geocoding-db');

const app = express();
const PORT = process.env.PORT || 3000;

// Use global fetch (available in Node.js 18+)
const fetch = globalThis.fetch;

// Initialize database
const geocodingDB = new GeocodingDatabase();

// Enable CORS for all routes
app.use(cors());

// Parse JSON bodies
app.use(express.json());

// Serve static files from the current directory
app.use(express.static(__dirname));

// Route for the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// API endpoint to proxy Google Sheets
app.get('/api/sheets/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { fetch } = await import('node-fetch');
        
        const sheetsUrl = `https://docs.google.com/spreadsheets/d/${id}/export?format=csv&gid=0`;
        console.log('Proxying Google Sheets request:', sheetsUrl);
        
        const response = await fetch(sheetsUrl);
        const csvData = await response.text();
        
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.send(csvData);
        
    } catch (error) {
        console.error('Sheets proxy error:', error);
        res.status(500).json({ error: 'Failed to fetch spreadsheet data' });
    }
});

// Fast geocoding API using database cache + Nominatim fallback
app.post('/api/geocode', async (req, res) => {
    try {
        const { addresses } = req.body;
        
        if (!addresses || !Array.isArray(addresses)) {
            return res.status(400).json({ error: 'Invalid addresses array' });
        }

        console.log(`🗺️ Geocoding request for ${addresses.length} addresses`);
        
        const results = [];
        const { fetch } = await import('node-fetch');
        
        for (const address of addresses) {
            try {
                // Check database first
                const cached = await geocodingDB.getCoordinates(address);
                
                if (cached !== undefined) {
                    // Found in database (either successful or failed)
                    results.push({
                        address,
                        success: cached !== null,
                        coordinates: cached,
                        source: 'database'
                    });
                    continue;
                }
                
                // Not in database, geocode with Nominatim
                console.log(`🌍 Geocoding new address: ${address}`);
                
                const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=1&q=${encodeURIComponent(address)}`;
                
                const controller = new AbortController();
                setTimeout(() => controller.abort(), 5000);
                
                const response = await fetch(nominatimUrl, { 
                    signal: controller.signal,
                    headers: { 'User-Agent': 'FGC-Event-Finder/1.0' }
                });
                
                if (response.ok) {
                    const data = await response.json();
                    
                    if (data && data.length > 0) {
                        const location = data[0];
                        const coordinates = {
                            lat: parseFloat(location.lat),
                            lng: parseFloat(location.lon),
                            display_name: location.display_name,
                            city: location.address?.city || location.address?.town || '',
                            state: location.address?.state || '',
                            country: location.address?.country || ''
                        };
                        
                        // Store in database
                        await geocodingDB.storeCoordinates(address, coordinates);
                        
                        results.push({
                            address,
                            success: true,
                            coordinates,
                            source: 'nominatim'
                        });
                    } else {
                        // No results found
                        await geocodingDB.storeCoordinates(address, null);
                        results.push({
                            address,
                            success: false,
                            coordinates: null,
                            source: 'nominatim'
                        });
                    }
                } else {
                    throw new Error(`HTTP ${response.status}`);
                }
                
                // Rate limiting - small delay between requests
                await new Promise(resolve => setTimeout(resolve, 200));
                
            } catch (error) {
                console.error(`Geocoding error for ${address}:`, error.message);
                
                // Store failed attempt
                await geocodingDB.storeCoordinates(address, null);
                
                results.push({
                    address,
                    success: false,
                    coordinates: null,
                    error: error.message,
                    source: 'error'
                });
            }
        }
        
        const successful = results.filter(r => r.success).length;
        console.log(`✅ Geocoding complete: ${successful}/${addresses.length} successful`);
        
        res.json({ 
            results, 
            summary: {
                total: addresses.length,
                successful,
                failed: addresses.length - successful
            }
        });
        
    } catch (error) {
        console.error('Geocoding API error:', error);
        res.status(500).json({ error: 'Geocoding service failed' });
    }
});

// Database statistics endpoint
app.get('/api/geocoding-stats', async (req, res) => {
    try {
        const stats = await geocodingDB.getStats();
        res.json(stats);
    } catch (error) {
        console.error('Stats error:', error);
        res.status(500).json({ error: 'Failed to get statistics' });
    }
});

// Test geocoding performance
app.get('/api/test-geocoding', async (req, res) => {
    const testAddresses = [
        "Los Angeles, CA",
        "New York, NY", 
        "Chicago, IL",
        "Seattle, WA",
        "Austin, TX"
    ];
    
    console.log('🧪 Running geocoding performance test...');
    const startTime = Date.now();
    
    try {
        const response = await fetch(`http://localhost:${PORT}/api/geocode`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ addresses: testAddresses })
        });
        
        const data = await response.json();
        const duration = Date.now() - startTime;
        
        res.json({
            test: 'geocoding_performance',
            duration_ms: duration,
            duration_seconds: (duration / 1000).toFixed(2),
            addresses_tested: testAddresses.length,
            addresses_per_second: (testAddresses.length / (duration / 1000)).toFixed(2),
            results: data
        });
        
    } catch (error) {
        res.status(500).json({ error: 'Test failed', message: error.message });
    }
});

// Initialize database and start server
async function startServer() {
    try {
        await geocodingDB.init();
        
        app.listen(PORT, () => {
            console.log('🚀 FGC Event Finder Server Started!');
            console.log(`📍 Server running at: http://localhost:${PORT}`);
            console.log(`🎮 Open your browser to: http://localhost:${PORT}`);
            console.log('');
            console.log('💡 Features enabled:');
            console.log('   ✅ CORS support for Google Sheets');
            console.log('   ✅ Static file serving');
            console.log('   ✅ Google Sheets proxy API');
            console.log('   ✅ SQLite geocoding database');
            console.log('   ✅ Fast geocoding API');
            console.log('');
            console.log('🛑 Press Ctrl+C to stop the server');
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}

startServer();

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n👋 Shutting down FGC Event Finder server...');
    geocodingDB.close();
    process.exit(0);
});