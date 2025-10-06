// Main application initialization and coordination
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Initialize the entire application
async function initializeApp() {
    try {
        console.log('Starting FGC Event Finder initialization...');
        
        // Show loading state
        showLoadingState();
        
        // Load event data
        await loadEventData();
        console.log('Event data loaded:', eventsData?.length || 0, 'events');
        
        // Initialize all components (with error handling)
        try {
            initFilters();
            console.log('Filters initialized');
        } catch (filterError) {
            console.warn('Filter initialization failed:', filterError);
        }
        
        try {
            initEventsDisplay();
            console.log('Events display initialized');
        } catch (eventsError) {
            console.warn('Events display initialization failed:', eventsError);
            // Fallback: directly display events
            if (typeof displayEventsList === 'function' && eventsData) {
                displayEventsList(eventsData);
            }
        }
        
        // Ensure events are displayed
        if (typeof updateEventsDisplay === 'function' && filteredEvents) {
            updateEventsDisplay(filteredEvents);
        } else if (typeof displayEventsList === 'function' && eventsData) {
            displayEventsList(eventsData);
        }
        
        // Load filters from URL if any
        try {
            if (typeof loadFiltersFromURL === 'function') {
                loadFiltersFromURL();
            }
        } catch (urlError) {
            console.warn('URL filter loading failed:', urlError);
        }
        
        // Hide loading state
        hideLoadingState();
        
        console.log('FGC Event Finder initialized successfully');
        
    } catch (error) {
        console.error('Error initializing app:', error);
        showErrorState('Failed to load the application. Please refresh the page.');
    }
}

// Google Maps callback function
window.initializeGoogleMaps = function() {
    console.log('Google Maps API callback triggered');
    if (typeof initMap === 'function') {
        initMap();
    } else {
        console.error('initMap function not found');
    }
};

// Load event data from Google Sheets or use sample data
async function loadEventData() {
    try {
        updateCacheIndicator('loading', 'Loading event data...');
        
        console.log('Loading event data with intelligent caching...');
        
        // Ensure SAMPLE_EVENTS is available
        if (typeof SAMPLE_EVENTS === 'undefined') {
            throw new Error('SAMPLE_EVENTS not defined');
        }
        
        // Try to load with caching from Google Sheets first
        if (typeof GOOGLE_SHEETS_CONFIG !== 'undefined') {
            // Check if CSV mode is enabled or API key is configured
            if (GOOGLE_SHEETS_CONFIG.useCSV || 
                (GOOGLE_SHEETS_CONFIG.apiKey && GOOGLE_SHEETS_CONFIG.apiKey !== 'YOUR_GOOGLE_SHEETS_API_KEY')) {
                
                console.log(`Loading events with Google Sheets ${GOOGLE_SHEETS_CONFIG.useCSV ? 'CSV' : 'API'} and caching...`);
                
                if (typeof loadEventsFromGoogleSheets === 'function') {
                    try {
                        const events = await loadEventsFromGoogleSheets();
                        updateCacheIndicator('cached', 'just loaded', events.length);
                    } catch (sheetsError) {
                        console.error('Google Sheets loading failed:', sheetsError);
                        updateCacheIndicator('error', 'Sheets failed - using sample data');
                        // Fallback to sample data
                        window.eventsData = [...SAMPLE_EVENTS];
                        window.filteredEvents = [...SAMPLE_EVENTS];
                    }
                } else {
                    throw new Error('loadEventsFromGoogleSheets function not available');
                }
            } else {
                console.log('Google Sheets not configured - using sample data');
                console.log('To use Google Sheets: Set useCSV=true or configure API key');
                // Use sample data
                window.eventsData = [...SAMPLE_EVENTS];
                window.filteredEvents = [...SAMPLE_EVENTS];
                updateCacheIndicator('error', 'Google Sheets not configured');
            }
        } else {
            console.log('GOOGLE_SHEETS_CONFIG not found - using sample data');
            // Use sample data
            window.eventsData = [...SAMPLE_EVENTS];
            window.filteredEvents = [...SAMPLE_EVENTS];
            updateCacheIndicator('error', 'Config missing - using sample data');
        }
        
        // Ensure global variables are set
        if (typeof eventsData === 'undefined' || !eventsData.length) {
            window.eventsData = [...SAMPLE_EVENTS];
            window.filteredEvents = [...SAMPLE_EVENTS];
        }
        
        console.log(`Loaded ${eventsData.length} events successfully`);
        
    } catch (error) {
        console.error('Error loading event data:', error);
        // Fallback to sample data
        if (typeof SAMPLE_EVENTS !== 'undefined') {
            window.eventsData = [...SAMPLE_EVENTS];
            window.filteredEvents = [...SAMPLE_EVENTS];
            console.log('Fallback: Using sample data with', SAMPLE_EVENTS.length, 'events');
        } else {
            throw new Error('No event data available');
        }
    }
}

// Show loading state
function showLoadingState() {
    const eventsContainer = document.getElementById('events-container');
    if (eventsContainer) {
        eventsContainer.innerHTML = '<div class="loading">Loading events...</div>';
    }
    
    const mapContainer = document.getElementById('map');
    if (mapContainer) {
        mapContainer.innerHTML = '<div class="loading">Loading map...</div>';
    }
}

// Hide loading state
function hideLoadingState() {
    // Loading states will be replaced by actual content
    // when the components initialize
}

// Show error state
function showErrorState(message) {
    const eventsContainer = document.getElementById('events-container');
    if (eventsContainer) {
        eventsContainer.innerHTML = `
            <div class="error-state">
                <h3>⚠️ Error</h3>
                <p>${message}</p>
                <button onclick="location.reload()">Retry</button>
            </div>
        `;
    }
}

// Handle window resize for responsive design
function handleWindowResize() {
    if (map) {
        // Trigger map resize for Leaflet if needed
        if (typeof window.map !== 'undefined' && window.map.invalidateSize) {
            window.map.invalidateSize();
        }
        
        // Refit bounds if there are markers
        if (markers.length > 0) {
            setTimeout(fitMapToMarkers, 100);
        }
    }
}

// Add resize listener
window.addEventListener('resize', debounce(handleWindowResize, 250));

// Handle browser back/forward buttons for filter state
window.addEventListener('popstate', function(event) {
    loadFiltersFromURL();
});

// Keyboard shortcuts
document.addEventListener('keydown', function(event) {
    // Focus search on Ctrl+F or Cmd+F (prevent default browser search)
    if ((event.ctrlKey || event.metaKey) && event.key === 'f') {
        event.preventDefault();
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.focus();
            searchInput.select();
        }
    }
    
    // Clear filters on Ctrl+R or Cmd+R (in addition to refresh)
    if ((event.ctrlKey || event.metaKey) && event.key === 'r' && event.shiftKey) {
        event.preventDefault();
        clearAllFilters();
    }
    
    // Escape key to clear search
    if (event.key === 'Escape') {
        const searchInput = document.getElementById('search-input');
        if (searchInput && document.activeElement === searchInput) {
            searchInput.value = '';
            handleSearchInput({ target: searchInput });
        }
    }
});

// Analytics and tracking (placeholder)
function trackEvent(eventName, properties = {}) {
    // Placeholder for analytics tracking
    console.log('Track event:', eventName, properties);
    
    // Example: Google Analytics
    // if (typeof gtag !== 'undefined') {
    //     gtag('event', eventName, properties);
    // }
}

// Performance monitoring
function measurePerformance(name, fn) {
    const start = performance.now();
    const result = fn();
    const end = performance.now();
    
    console.log(`${name} took ${end - start} milliseconds`);
    
    return result;
}

// Error reporting (placeholder)
function reportError(error, context = {}) {
    console.error('Application error:', error, context);
    
    // Example: Send to error reporting service
    // if (typeof Sentry !== 'undefined') {
    //     Sentry.captureException(error, { extra: context });
    // }
}

// Service worker registration (for PWA capabilities)
function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('Service Worker registered:', registration);
            })
            .catch(error => {
                console.log('Service Worker registration failed:', error);
            });
    }
}

// Export functions for global access
window.FGCEventFinder = {
    initializeApp,
    loadEventData,
    trackEvent,
    reportError
};

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}

// Initialize map after Leaflet loads
setTimeout(() => {
    if (typeof L !== 'undefined' && typeof initMap === 'function') {
        console.log('Initializing Leaflet map...');
        initMap();
    } else {
        console.log('Leaflet not loaded yet, retrying...');
        setTimeout(() => {
            if (typeof L !== 'undefined' && typeof initMap === 'function') {
                initMap();
            }
        }, 1000);
    }
}, 500);

// Debug function to manually test events display
window.testEventsDisplay = function() {
    console.log('Testing events display...');
    console.log('SAMPLE_EVENTS:', typeof SAMPLE_EVENTS !== 'undefined' ? SAMPLE_EVENTS.length : 'undefined');
    console.log('filteredEvents:', typeof filteredEvents !== 'undefined' ? filteredEvents.length : 'undefined');
    console.log('eventsData:', typeof eventsData !== 'undefined' ? eventsData.length : 'undefined');
    
    if (typeof displayEventsList === 'function' && typeof SAMPLE_EVENTS !== 'undefined') {
        displayEventsList(SAMPLE_EVENTS);
    } else {
        console.error('displayEventsList function or SAMPLE_EVENTS not available');
    }
};

// Emergency fallback initialization
setTimeout(() => {
    console.log('Emergency fallback check...');
    const eventsContainer = document.getElementById('events-container');
    
    if (eventsContainer && eventsContainer.innerHTML.includes('Error')) {
        console.log('Error detected, trying emergency initialization');
        
        // Try to force display sample events
        if (typeof SAMPLE_EVENTS !== 'undefined' && typeof displayEventsList === 'function') {
            console.log('Attempting emergency display of sample events');
            displayEventsList(SAMPLE_EVENTS);
        } else {
            // Manual fallback
            if (eventsContainer) {
                eventsContainer.innerHTML = `
                    <div class="event-card">
                        <div class="event-title">Sample Event 1</div>
                        <div class="event-location">📍 Los Angeles, CA</div>
                        <div class="event-description">Loading events...</div>
                    </div>
                `;
            }
        }
    }
}, 2000);

// Cache status management functions
function updateCacheIndicator(status, message, eventCount = null) {
    const indicator = document.getElementById('cache-indicator');
    const refreshBtn = document.getElementById('refresh-data');
    
    if (!indicator) return;
    
    // Remove all status classes
    indicator.classList.remove('cached', 'loading', 'error');
    
    // Add appropriate class and update message
    switch (status) {
        case 'cached':
            indicator.classList.add('cached');
            indicator.textContent = `✓ ${eventCount} events cached (${message})`;
            if (refreshBtn) refreshBtn.disabled = false;
            break;
        case 'loading':
            indicator.classList.add('loading');
            indicator.textContent = `⏳ ${message}`;
            if (refreshBtn) refreshBtn.disabled = true;
            break;
        case 'error':
            indicator.classList.add('error');
            indicator.textContent = `⚠️ ${message}`;
            if (refreshBtn) refreshBtn.disabled = false;
            break;
        default:
            indicator.textContent = message;
            if (refreshBtn) refreshBtn.disabled = false;
    }
}

// Setup cache management when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    const refreshBtn = document.getElementById('refresh-data');
    const loadSheetsBtn = document.getElementById('load-sheets-btn');
    
    if (refreshBtn) {
        refreshBtn.addEventListener('click', async function() {
            updateCacheIndicator('loading', 'Refreshing event data...');
            
            try {
                const events = await window.refreshEventData();
                updateCacheIndicator('cached', 'Fresh data loaded', events.length);
                
                // Show success message briefly
                setTimeout(() => {
                    const cacheAge = getCacheAge();
                    const ageText = cacheAge < 60000 ? 'just now' : 
                                   cacheAge < 300000 ? `${Math.floor(cacheAge/60000)}m ago` :
                                   'recently';
                    updateCacheIndicator('cached', ageText, events.length);
                }, 2000);
                
            } catch (error) {
                console.error('Manual refresh failed:', error);
                updateCacheIndicator('error', 'Refresh failed - using cached data');
            }
        });
    }
    
    // Google Sheets data loading functionality
    if (loadSheetsBtn) {
        loadSheetsBtn.addEventListener('click', async function() {
            const statusDiv = document.getElementById('data-loading-status');
            
            try {
                // Show loading state
                loadSheetsBtn.disabled = true;
                loadSheetsBtn.textContent = '⏳ Loading...';
                if (statusDiv) {
                    statusDiv.style.display = 'block';
                    statusDiv.textContent = 'Connecting to Google Sheets...';
                    statusDiv.style.color = '#2563eb';
                }
                
                updateCacheIndicator('loading', 'Loading Google Sheets data...');
                
                // Force fresh data load from Google Sheets
                console.log('🔄 Starting fresh Google Sheets data load...');
                
                // Clear any existing cache first
                if (typeof clearEventCache === 'function') {
                    clearEventCache();
                }
                
                // Load fresh data
                const events = await loadFreshEvents();
                
                if (events && events.length > 0) {
                    // Success!
                    const eventCount = events.length;
                    loadSheetsBtn.textContent = `✅ Loaded ${eventCount} events`;
                    updateCacheIndicator('cached', `Fresh data loaded`, eventCount);
                    
                    if (statusDiv) {
                        statusDiv.textContent = `✅ Successfully loaded ${eventCount} events from Google Sheets`;
                        statusDiv.style.color = '#16a34a';
                    }
                    
                    // Refresh the display
                    if (typeof initEventsDisplay === 'function') {
                        initEventsDisplay();
                    }
                    if (typeof updateEventsDisplay === 'function' && typeof filteredEvents !== 'undefined') {
                        updateEventsDisplay(filteredEvents);
                    }
                    
                    // Reset button after delay
                    setTimeout(() => {
                        loadSheetsBtn.textContent = '📊 Load Sheets';
                        loadSheetsBtn.disabled = false;
                        if (statusDiv) {
                            statusDiv.style.display = 'none';
                        }
                    }, 3000);
                    
                } else {
                    throw new Error('No events loaded from Google Sheets');
                }
                
            } catch (error) {
                console.error('Google Sheets loading failed:', error);
                
                loadSheetsBtn.textContent = '❌ Failed';
                loadSheetsBtn.disabled = false;
                
                if (statusDiv) {
                    statusDiv.textContent = `❌ Failed to load: ${error.message}`;
                    statusDiv.style.color = '#dc2626';
                }
                
                updateCacheIndicator('error', 'Google Sheets load failed');
                
                // Reset button after delay
                setTimeout(() => {
                    loadSheetsBtn.textContent = '📊 Load Sheets';
                }, 3000);
            }
        });
    }
    
    // Start periodic cache status updates
    function updateStatus() {
        const cacheAge = getCacheAge();
        const eventCount = eventsData ? eventsData.length : 0;
        
        if (cacheAge === Infinity) {
            updateCacheIndicator('error', 'No cached data');
        } else if (cacheAge < 60000) {
            updateCacheIndicator('cached', 'just now', eventCount);
        } else if (cacheAge < 300000) {
            updateCacheIndicator('cached', `${Math.floor(cacheAge/60000)}m ago`, eventCount);
        } else if (cacheAge < 3600000) {
            updateCacheIndicator('cached', `${Math.floor(cacheAge/3600000)}h ago`, eventCount);
        } else {
            updateCacheIndicator('cached', 'old cache', eventCount);
        }
    }
    
    // Update status every 30 seconds after app loads
    setTimeout(() => {
        updateStatus();
        setInterval(updateStatus, 30000);
    }, 1000);
});