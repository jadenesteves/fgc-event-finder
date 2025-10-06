# 🗺️ FGC Event Finder - Geocoding System

## 🎯 **What's New:**

Your FGC Event Finder now has **intelligent geocoding** that automatically converts addresses to map coordinates!

## ⚡ **How It Works:**

1. **Loads your spreadsheet** data from Google Sheets
2. **Identifies events** without latitude/longitude coordinates  
3. **Geocodes addresses** using OpenStreetMap's Nominatim service
4. **Caches results** locally for 30 days (fast repeat loading)
5. **Updates the map** with precise event locations
6. **Shows progress** with status indicators

## 🚀 **Features:**

✅ **Automatic geocoding** - No manual coordinate entry needed  
✅ **Smart caching** - Addresses geocoded once, cached for 30 days  
✅ **Batch processing** - Handles multiple addresses efficiently  
✅ **Rate limiting** - Respectful 1-second delays between API calls  
✅ **Progress tracking** - Visual status updates during geocoding  
✅ **Error handling** - Graceful fallbacks for failed addresses  
✅ **Map updates** - Instant plotting after geocoding complete  

## 📊 **Status Indicators:**

- **Cache Status**: Shows data loading and caching status
- **Geocoding Status**: Shows address-to-coordinate conversion progress
- **Map Markers**: Events with coordinates appear as pins on map

## 🔧 **Testing Commands (Browser Console):**

```javascript
// Check geocoding cache statistics
getGeocodingStats()

// Manually geocode a single address
geocodeAddress("123 Main St, Los Angeles, CA")

// Clear geocoding cache (forces re-geocoding)
clearGeocodingCache()

// Manually refresh all data and re-geocode
window.refreshEventData()
```

## 📋 **Spreadsheet Requirements:**

For best results, ensure your spreadsheet has:
- **Address column** with full addresses (street, city, state/country)
- **Consistent formatting** (e.g., "123 Main St, Los Angeles, CA, USA")
- **Valid addresses** that exist in OpenStreetMap

## 🎮 **Expected Flow:**

1. **App loads** → "Loading event data..."
2. **Spreadsheet fetched** → "Geocoding X addresses..."  
3. **Coordinates found** → "Map updated: X events plotted"
4. **Events appear** on map with game-specific colored markers

## 🔍 **Troubleshooting:**

**If events don't appear on map:**
- Check browser console for geocoding messages
- Verify addresses are complete and valid
- Use test commands above to diagnose issues

**Common address formats that work well:**
- "1234 Main Street, Los Angeles, CA, USA"
- "Game Store Name, 456 Oak Ave, Seattle, WA"
- "Community Center, 789 Elm St, Austin, TX 78701"

Your events should now automatically plot on the map! 🎯