// Event display and management functionality
let currentSelectedEvent = null;

// Display events in the sidebar list
function displayEventsList(events) {
    console.log('displayEventsList called with:', events ? events.length : 0, 'events');
    
    const eventsContainer = document.getElementById('events-container');
    const eventCount = document.getElementById('event-count');
    
    if (!eventsContainer) {
        console.error('Events container element not found');
        return;
    }
    
    if (!eventCount) {
        console.error('Event count element not found');
        return;
    }
    
    // Update event count
    eventCount.textContent = events ? events.length : 0;
    
    // Clear existing events
    eventsContainer.innerHTML = '';
    
    if (!events || events.length === 0) {
        eventsContainer.innerHTML = '<div class="no-events">No events found matching your criteria.</div>';
        return;
    }
    
    console.log('Creating event cards...');
    
    // Create event cards
    events.forEach((event, index) => {
        try {
            const eventCard = createEventCard(event);
            eventsContainer.appendChild(eventCard);
            console.log(`Created card ${index + 1}:`, event.name);
        } catch (error) {
            console.error('Error creating event card:', error, event);
        }
    });
    
    console.log('Finished creating event cards');
}

// Create an event card element
function createEventCard(event) {
    const card = document.createElement('div');
    card.className = 'event-card';
    card.dataset.eventId = event.id;
    
    // Get game abbreviations - with fallback
    const gamesText = event.games.map(gameId => {
        if (typeof FIGHTING_GAMES !== 'undefined' && FIGHTING_GAMES[gameId]) {
            return FIGHTING_GAMES[gameId].abbr;
        }
        return gameId.toUpperCase();
    }).join(', ');
    
    // Create tags
    const tagsHTML = createEventTags(event);
    
    card.innerHTML = `
        <div class="event-title">${event.name}</div>
        <div class="event-location">
            📍 ${event.location.city}, ${event.location.state || event.location.country}
        </div>
        <div class="event-details">
            ${tagsHTML}
        </div>
        <div class="event-description">${event.description}</div>
    `;
    
    // Add click handler
    card.addEventListener('click', () => {
        selectEvent(event);
    });
    
    // Add hover effects
    card.addEventListener('mouseenter', () => {
        highlightEventOnMap(event);
    });
    
    card.addEventListener('mouseleave', () => {
        removeMapHighlight();
    });
    
    return card;
}

// Create tags for an event
function createEventTags(event) {
    const tags = [];
    
    // Game tags - with fallback
    event.games.forEach(gameId => {
        if (typeof FIGHTING_GAMES !== 'undefined' && FIGHTING_GAMES[gameId]) {
            const game = FIGHTING_GAMES[gameId];
            tags.push(`<span class="event-tag game" style="background-color: ${game.color}">${game.abbr}</span>`);
        } else {
            // Fallback styling
            tags.push(`<span class="event-tag game">${gameId.toUpperCase()}</span>`);
        }
    });
    
    // Frequency tag
    tags.push(`<span class="event-tag frequency">${event.frequency}</span>`);
    
    // Day tag
    tags.push(`<span class="event-tag">${event.day}</span>`);
    
    // Transport tag
    if (event.publicTransport) {
        tags.push(`<span class="event-tag transport">🚇 Transit</span>`);
    }
    
    // Status tag
    if (!event.active) {
        tags.push(`<span class="event-tag" style="background-color: #e74c3c;">Inactive</span>`);
    }
    
    return tags.join('');
}

// Select an event (highlight in list and map)
function selectEvent(event) {
    // Remove previous selection
    document.querySelectorAll('.event-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    // Add selection to current card
    const eventCard = document.querySelector(`[data-event-id="${event.id}"]`);
    if (eventCard) {
        eventCard.classList.add('selected');
    }
    
    // Focus on event in map
    if (map && event.location) {
        map.setCenter({
            lat: event.location.lat,
            lng: event.location.lng
        });
        map.setZoom(15);
        
        // Find and click the corresponding marker
        const marker = markers.find(m => m.getTitle() === event.name);
        if (marker) {
            google.maps.event.trigger(marker, 'click');
        }
    }
    
    currentSelectedEvent = event;
}

// Highlight event on map (on hover)
function highlightEventOnMap(event) {
    const marker = markers.find(m => m.getTitle() === event.name);
    if (marker) {
        // Increase marker size temporarily
        marker.setIcon({
            ...marker.getIcon(),
            scale: 8
        });
    }
}

// Remove map highlight
function removeMapHighlight() {
    markers.forEach(marker => {
        // Reset marker size
        const icon = marker.getIcon();
        if (icon.scale && icon.scale > 6) {
            marker.setIcon({
                ...icon,
                scale: 6
            });
        }
    });
}

// Sort events by various criteria
function sortEvents(events, criteria) {
    const sortedEvents = [...events];
    
    switch (criteria) {
        case 'name':
            return sortedEvents.sort((a, b) => a.name.localeCompare(b.name));
        
        case 'location':
            return sortedEvents.sort((a, b) => {
                const locationA = `${a.location.city}, ${a.location.state || a.location.country}`;
                const locationB = `${b.location.city}, ${b.location.state || b.location.country}`;
                return locationA.localeCompare(locationB);
            });
        
        case 'frequency':
            const frequencyOrder = ['daily', 'weekly', 'biweekly', 'monthly', 'yearly', 'irregular'];
            return sortedEvents.sort((a, b) => {
                const indexA = frequencyOrder.indexOf(a.frequency);
                const indexB = frequencyOrder.indexOf(b.frequency);
                return indexA - indexB;
            });
        
        case 'day':
            const dayOrder = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday', 'weekend'];
            return sortedEvents.sort((a, b) => {
                const indexA = dayOrder.indexOf(a.day);
                const indexB = dayOrder.indexOf(b.day);
                return indexA - indexB;
            });
        
        case 'type':
            return sortedEvents.sort((a, b) => a.eventType.localeCompare(b.eventType));
        
        default:
            return sortedEvents;
    }
}

// Update the display when events change
function updateEventsDisplay(events) {
    filteredEvents = events;
    displayEventsList(events);
    updateMapDisplay(events);
}

// Initialize events display
function initEventsDisplay() {
    console.log('Initializing events display...');
    
    // Try multiple sources for events data
    let eventsToDisplay = [];
    
    if (typeof filteredEvents !== 'undefined' && filteredEvents.length > 0) {
        eventsToDisplay = filteredEvents;
        console.log(`Using filteredEvents: ${eventsToDisplay.length} events`);
    } else if (typeof eventsData !== 'undefined' && eventsData.length > 0) {
        eventsToDisplay = eventsData;
        console.log(`Using eventsData: ${eventsToDisplay.length} events`);
    } else if (typeof SAMPLE_EVENTS !== 'undefined' && SAMPLE_EVENTS.length > 0) {
        eventsToDisplay = SAMPLE_EVENTS;
        console.log(`Using SAMPLE_EVENTS: ${eventsToDisplay.length} events`);
    }
    
    if (eventsToDisplay.length > 0) {
        try {
            displayEventsList(eventsToDisplay);
            console.log('Events displayed successfully');
        } catch (error) {
            console.error('Error displaying events:', error);
            showFallbackEvents();
        }
    } else {
        console.warn('No events available to display');
        showFallbackEvents();
    }
}

// Show fallback events when all else fails
function showFallbackEvents() {
    const eventsContainer = document.getElementById('events-container');
    if (eventsContainer) {
        eventsContainer.innerHTML = `
            <div class="event-card">
                <div class="event-title">Loading Events...</div>
                <div class="event-location">📍 Please wait while we load your events</div>
                <div class="event-description">If this persists, please refresh the page.</div>
            </div>
        `;
    }
}