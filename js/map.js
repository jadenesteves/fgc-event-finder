// Map functionality for FGC Event Finder using Leaflet
let map;
let markers = [];
let markersLayer;

// Initialize the map with Leaflet
function initMap() {
    console.log('Initializing Leaflet Map...');
    
    const mapElement = document.getElementById('map');
    if (!mapElement) {
        console.error('Map element not found');
        return;
    }
    
    if (typeof L === 'undefined') {
        console.error('Leaflet library not loaded');
        return;
    }
    
    try {
        // Create map centered on Los Angeles with modest styling
        map = L.map('map', {
            center: [34.0522, -118.2437],
            zoom: 4,
            zoomControl: true,
            attributionControl: true
        });
        
        // Add OpenStreetMap tiles with a clean, modest style
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
        }).addTo(map);
        
        // Create a layer group for markers
        markersLayer = L.layerGroup().addTo(map);
        
        console.log('Leaflet map created successfully');
        
        // Display events if data is available
        if (typeof filteredEvents !== 'undefined' && filteredEvents.length > 0) {
            displayEventsOnMap(filteredEvents);
        } else {
            console.log('No filtered events available yet');
        }
        
        getUserLocation();
        
    } catch (error) {
        console.error('Error initializing map:', error);
    }
}

// Get user's current location
function getUserLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const userLocation = [position.coords.latitude, position.coords.longitude];
                
                // Center map on user location
                map.setView(userLocation, 10);
                
                // Create custom user location icon
                const userIcon = L.divIcon({
                    className: 'user-location-marker',
                    html: '<div style="background-color: #e74c3c; width: 16px; height: 16px; border-radius: 50%; border: 3px solid #2c3e50; box-shadow: 0 0 0 3px rgba(231, 76, 60, 0.3);"></div>',
                    iconSize: [22, 22],
                    iconAnchor: [11, 11]
                });
                
                // Add user location marker
                L.marker(userLocation, { 
                    icon: userIcon,
                    title: 'Your Location'
                }).addTo(map)
                  .bindPopup('📍 Your Location')
                  .openPopup();
            },
            (error) => {
                console.log('Geolocation error:', error);
            }
        );
    }
}

// Display events on the map
function displayEventsOnMap(events) {
    clearMarkers();
    
    if (!events || events.length === 0) {
        console.log('No events to display on map');
        return;
    }
    
    console.log(`🗺️ Displaying ${events.length} events on map`);
    
    let validEvents = 0;
    let invalidEvents = 0;
    
    events.forEach(event => {
        if (event.location && event.location.lat && event.location.lng && 
            !isNaN(event.location.lat) && !isNaN(event.location.lng) &&
            event.location.lat !== 0 && event.location.lng !== 0) {
            
            createEventMarker(event);
            validEvents++;
        } else {
            console.warn(`⚠️ Event "${event.name}" missing coordinates:`, {
                lat: event.location?.lat,
                lng: event.location?.lng,
                address: event.location?.address
            });
            invalidEvents++;
        }
    });
    
    console.log(`📍 Map updated: ${validEvents} events plotted, ${invalidEvents} events missing coordinates`);
    
    if (validEvents > 0) {
        fitMapToMarkers();
    }
}

// Update map display (called after geocoding or filtering)
function updateMapDisplay(events) {
    console.log('🔄 Updating map display...');
    displayEventsOnMap(events || filteredEvents);
}

// Global function to make it available to other modules
window.updateMapDisplay = updateMapDisplay;

// Create a marker for an event
function createEventMarker(event) {
    const markerColor = getMarkerColor(event);
    const markerIcon = getMarkerIcon(event.eventType);
    
    // Create custom marker icon
    const customIcon = L.divIcon({
        className: 'custom-event-marker',
        html: `
            <div style="
                background-color: ${markerColor}; 
                width: 24px; 
                height: 24px; 
                border-radius: 50%; 
                border: 3px solid white; 
                box-shadow: 0 2px 6px rgba(0,0,0,0.3);
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 12px;
                color: white;
                font-weight: bold;
            ">
                ${markerIcon}
            </div>
        `,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
        popupAnchor: [0, -15]
    });
    
    const marker = L.marker([event.location.lat, event.location.lng], {
        icon: customIcon,
        title: event.name
    });
    
    // Create popup content
    const popupContent = createPopupContent(event);
    marker.bindPopup(popupContent, {
        maxWidth: 300,
        className: 'event-popup'
    });
    
    // Add click event for event selection
    marker.on('click', () => {
        selectEvent(event);
    });
    
    // Add to markers layer
    markersLayer.addLayer(marker);
    markers.push(marker);
    
    return marker;
}

// Get marker color based on event type
function getMarkerColor(event) {
    switch (event.eventType) {
        case 'major': return '#e74c3c';
        case 'local': return '#3498db';
        case 'online': return '#9b59b6';
        default: return '#2c3e50';
    }
}

// Get marker icon based on event type
function getMarkerIcon(eventType) {
    switch (eventType) {
        case 'major': return '🏆';
        case 'local': return '🥊';
        case 'online': return '💻';
        default: return '🎮';
    }
}

// Create popup content for events
function createPopupContent(event) {
    const gamesText = event.games.map(gameId => {
        const game = FIGHTING_GAMES[gameId];
        return game ? game.abbr : gameId;
    }).join(', ');
    
    const transportIcon = event.publicTransport ? '🚇' : '🚗';
    const statusIcon = event.active ? '🟢' : '🔴';
    
    return `
        <div class="event-popup-content">
            <h3 style="margin: 0 0 10px 0; color: #2c3e50;">${event.name}</h3>
            <p><strong>📍 Location:</strong> ${event.location.address}</p>
            <p><strong>🎮 Games:</strong> ${gamesText}</p>
            <p><strong>📅 Frequency:</strong> ${event.frequency}</p>
            <p><strong>📆 Day:</strong> ${event.day}</p>
            <p><strong>🏷️ Type:</strong> ${event.eventType}</p>
            <p><strong>Status:</strong> ${statusIcon} ${event.active ? 'Active' : 'Inactive'}</p>
            <p><strong>Transport:</strong> ${transportIcon} ${event.publicTransport ? 'Public transport available' : 'Car recommended'}</p>
            ${event.entryFee ? `<p><strong>💰 Entry:</strong> ${event.entryFee}</p>` : ''}
            ${event.startTime ? `<p><strong>🕐 Time:</strong> ${event.startTime}</p>` : ''}
            <p><strong>📝 Description:</strong> ${event.description}</p>
            ${event.website ? `<p><a href="${event.website}" target="_blank" style="color: #e74c3c; text-decoration: none;">🌐 Visit Website</a></p>` : ''}
        </div>
    `;
}

// Clear all markers from the map
function clearMarkers() {
    if (markersLayer) {
        markersLayer.clearLayers();
    }
    markers = [];
}

// Fit map bounds to show all markers
function fitMapToMarkers() {
    if (markers.length === 0) return;
    
    // Create bounds from all marker positions
    const group = new L.featureGroup(markers);
    map.fitBounds(group.getBounds(), {
        padding: [20, 20],
        maxZoom: 15
    });
}

// Update map when events are filtered
function updateMapDisplay(events) {
    displayEventsOnMap(events);
}

// Highlight event on map (on hover)
function highlightEventOnMap(event) {
    // Find the marker for this event
    markers.forEach(marker => {
        if (marker.options.title === event.name) {
            // Temporarily change the marker style
            const currentIcon = marker.getElement();
            if (currentIcon) {
                currentIcon.style.transform = 'scale(1.2)';
                currentIcon.style.zIndex = '1000';
            }
        }
    });
}

// Remove map highlight
function removeMapHighlight() {
    // Reset all markers to normal size
    markers.forEach(marker => {
        const currentIcon = marker.getElement();
        if (currentIcon) {
            currentIcon.style.transform = 'scale(1)';
            currentIcon.style.zIndex = 'auto';
        }
    });
}

// Search for events near a location using Nominatim (OpenStreetMap's geocoding service)
async function searchNearLocation(address) {
    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`);
        const results = await response.json();
        
        if (results && results.length > 0) {
            const location = results[0];
            const lat = parseFloat(location.lat);
            const lng = parseFloat(location.lon);
            
            map.setView([lat, lng], 12);
            
            // Optionally add a marker for the searched location
            L.marker([lat, lng])
                .addTo(map)
                .bindPopup(`📍 ${location.display_name}`)
                .openPopup();
        }
    } catch (error) {
        console.error('Geocoding error:', error);
    }
}

// Calculate distance between two points (Haversine formula)
function calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c; // Distance in kilometers
}