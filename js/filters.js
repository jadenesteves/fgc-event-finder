// Filtering functionality for events
let currentFilters = {
    search: '',
    games: [],
    countries: [],
    frequencies: [],
    eventTypes: [],
    days: [],
    active: true,
    publicTransport: false
};

// Initialize filters
function initFilters() {
    console.log('Initializing filters...');
    setupFilterEventListeners();
    initializeCheckboxFilters();
    console.log('Filters initialized');
}

// Setup event listeners for filter controls
function setupFilterEventListeners() {
    // Search input
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    
    searchInput.addEventListener('input', debounce(handleSearchInput, 300));
    searchBtn.addEventListener('click', applyFilters);
    
    // Checkbox groups
    setupCheckboxGroupListeners('game-filter', handleFilterChange);
    setupCheckboxGroupListeners('country-filter', handleFilterChange);
    setupCheckboxGroupListeners('frequency-filter', handleFilterChange);
    setupCheckboxGroupListeners('event-type-filter', handleFilterChange);
    setupCheckboxGroupListeners('day-filter', handleFilterChange);
    
    // Special checkboxes
    document.getElementById('active-filter').addEventListener('change', handleFilterChange);
    document.getElementById('transport-filter').addEventListener('change', handleFilterChange);
    
    // Filter action buttons
    document.getElementById('apply-filters').addEventListener('click', applyFilters);
    document.getElementById('clear-filters').addEventListener('click', clearAllFilters);
}

// Setup event listeners for checkbox groups
function setupCheckboxGroupListeners(groupId, handler) {
    const group = document.getElementById(groupId);
    if (group) {
        const checkboxes = group.querySelectorAll('input[type="checkbox"]');
        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', handler);
        });
    }
}

// Generic filter change handler
function handleFilterChange() {
    updateCurrentFilters();
    applyFilters();
}

// Update current filters from UI
function updateCurrentFilters() {
    // Games
    currentFilters.games = getCheckedValues('game-filter');
    
    // Countries  
    currentFilters.countries = getCheckedValues('country-filter');
    
    // Frequency
    currentFilters.frequencies = getCheckedValues('frequency-filter');
    
    // Event types
    currentFilters.eventTypes = getCheckedValues('event-type-filter');
    
    // Days
    currentFilters.days = getCheckedValues('day-filter');
    
    // Special filters
    currentFilters.active = document.getElementById('active-filter').checked;
    currentFilters.publicTransport = document.getElementById('transport-filter').checked;
}

// Get checked values from a checkbox group
function getCheckedValues(groupId) {
    const group = document.getElementById(groupId);
    if (!group) return [];
    
    const checkboxes = group.querySelectorAll('input[type="checkbox"]:checked');
    return Array.from(checkboxes).map(cb => cb.value);
}

// Initialize checkbox filters (no dynamic population needed as they're now in HTML)
function initializeCheckboxFilters() {
    console.log('Initializing checkbox filters');
    // Checkbox filters are now static in HTML, so just update current filters
    updateCurrentFilters();
}

// Get full country name from country code
function getCountryName(countryCode) {
    const countryNames = {
        'US': 'United States',
        'CA': 'Canada',
        'UK': 'United Kingdom',
        'JP': 'Japan',
        'AU': 'Australia',
        'DE': 'Germany',
        'FR': 'France',
        'KR': 'South Korea',
        'BR': 'Brazil',
        'MX': 'Mexico'
    };
    
    return countryNames[countryCode] || countryCode;
}

// Filter event handlers
function handleSearchInput(event) {
    currentFilters.search = event.target.value.toLowerCase();
    applyFilters();
}

// Apply all active filters
function applyFilters() {
    console.log('Applying filters:', currentFilters);
    
    if (!eventsData || eventsData.length === 0) {
        console.warn('No events data available for filtering');
        return;
    }
    
    let filtered = [...eventsData];
    
    // Search filter
    if (currentFilters.search) {
        filtered = filtered.filter(event => {
            const searchText = currentFilters.search;
            return (
                event.name.toLowerCase().includes(searchText) ||
                event.description.toLowerCase().includes(searchText) ||
                event.location.address.toLowerCase().includes(searchText) ||
                event.location.city.toLowerCase().includes(searchText) ||
                event.organizer.toLowerCase().includes(searchText) ||
                event.games.some(gameId => {
                    const game = FIGHTING_GAMES && FIGHTING_GAMES[gameId];
                    return game && game.name.toLowerCase().includes(searchText);
                })
            );
        });
    }
    
    // Games filter (multiple selection)
    if (currentFilters.games.length > 0) {
        filtered = filtered.filter(event => {
            return currentFilters.games.some(gameId => event.games.includes(gameId));
        });
    }
    
    // Countries filter (multiple selection)
    if (currentFilters.countries.length > 0) {
        filtered = filtered.filter(event => {
            return currentFilters.countries.includes(event.location.country);
        });
    }
    
    // Frequencies filter (multiple selection)
    if (currentFilters.frequencies.length > 0) {
        filtered = filtered.filter(event => {
            return currentFilters.frequencies.includes(event.frequency);
        });
    }
    
    // Event types filter (multiple selection)
    if (currentFilters.eventTypes.length > 0) {
        filtered = filtered.filter(event => {
            return currentFilters.eventTypes.includes(event.eventType);
        });
    }
    
    // Days filter (multiple selection)
    if (currentFilters.days.length > 0) {
        filtered = filtered.filter(event => {
            return currentFilters.days.includes(event.day);
        });
    }
    
    // Active filter
    if (currentFilters.active) {
        filtered = filtered.filter(event => event.active === true);
    }
    
    // Public transport filter
    if (currentFilters.publicTransport) {
        filtered = filtered.filter(event => event.publicTransport === true);
    }
    
    console.log(`Filtered from ${eventsData.length} to ${filtered.length} events`);
    
    // Update display
    updateEventsDisplay(filtered);
    
    // Update URL with current filters (for bookmarking)
    updateURLWithFilters();
}

// Clear all filters
function clearAllFilters() {
    console.log('Clearing all filters');
    
    // Reset filter object
    currentFilters = {
        search: '',
        games: [],
        countries: [],
        frequencies: [],
        eventTypes: [],
        days: [],
        active: true,
        publicTransport: false
    };
    
    // Reset search input
    document.getElementById('search-input').value = '';
    
    // Clear all checkboxes
    clearCheckboxGroup('game-filter');
    clearCheckboxGroup('country-filter');
    clearCheckboxGroup('frequency-filter');
    clearCheckboxGroup('event-type-filter');
    clearCheckboxGroup('day-filter');
    
    // Reset special checkboxes
    document.getElementById('active-filter').checked = true;
    document.getElementById('transport-filter').checked = false;
    
    // Apply filters (show all events)
    applyFilters();
}

// Clear all checkboxes in a group
function clearCheckboxGroup(groupId) {
    const group = document.getElementById(groupId);
    if (group) {
        const checkboxes = group.querySelectorAll('input[type="checkbox"]');
        checkboxes.forEach(checkbox => {
            checkbox.checked = false;
        });
    }
}

// Update URL with current filters for bookmarking
function updateURLWithFilters() {
    const params = new URLSearchParams();
    
    if (currentFilters.search) params.set('search', currentFilters.search);
    if (currentFilters.games.length > 0) params.set('games', currentFilters.games.join(','));
    if (currentFilters.country) params.set('country', currentFilters.country);
    if (currentFilters.frequency) params.set('frequency', currentFilters.frequency);
    if (currentFilters.day) params.set('day', currentFilters.day);
    if (currentFilters.eventType) params.set('type', currentFilters.eventType);
    if (!currentFilters.active) params.set('inactive', 'true');
    if (currentFilters.publicTransport) params.set('transport', 'true');
    
    const newURL = params.toString() ? `${window.location.pathname}?${params.toString()}` : window.location.pathname;
    window.history.replaceState({}, '', newURL);
}

// Load filters from URL parameters
function loadFiltersFromURL() {
    const params = new URLSearchParams(window.location.search);
    
    if (params.has('search')) {
        currentFilters.search = params.get('search');
        document.getElementById('search-input').value = currentFilters.search;
    }
    
    if (params.has('games')) {
        currentFilters.games = params.get('games').split(',').filter(g => g);
        const gameFilter = document.getElementById('game-filter');
        currentFilters.games.forEach(gameId => {
            const option = gameFilter.querySelector(`option[value="${gameId}"]`);
            if (option) option.selected = true;
        });
    }
    
    if (params.has('country')) {
        currentFilters.country = params.get('country');
        document.getElementById('country-filter').value = currentFilters.country;
    }
    
    if (params.has('frequency')) {
        currentFilters.frequency = params.get('frequency');
        document.getElementById('frequency-filter').value = currentFilters.frequency;
    }
    
    if (params.has('day')) {
        currentFilters.day = params.get('day');
        document.getElementById('day-filter').value = currentFilters.day;
    }
    
    if (params.has('type')) {
        currentFilters.eventType = params.get('type');
        document.getElementById('event-type-filter').value = currentFilters.eventType;
    }
    
    if (params.has('inactive')) {
        currentFilters.active = false;
        document.getElementById('active-filter').checked = false;
    }
    
    if (params.has('transport')) {
        currentFilters.publicTransport = true;
        document.getElementById('transport-filter').checked = true;
    }
    
    // Apply loaded filters
    applyFilters();
}

// Debounce function to limit API calls
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}