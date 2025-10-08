class SindhudurgChatbot {
    constructor() {
        this.baseURL = window.location.origin;
        this.data = {
            places: [],
            hotels: {},
            railways: {}
        };
        this.currentState = 'initial';
        this.currentCategory = null;
        this.currentPlace = null;
        this.conversationHistory = [];
        
        this.initializeElements();
        this.bindEvents();
        this.loadData();
    }

    initializeElements() {
        this.chatMessages = document.getElementById('chatMessages');
        this.quickActions = document.getElementById('quickActions');
        this.messageInput = document.getElementById('messageInput');
    }

    bindEvents() {
        // Enter key support for message input
        if (this.messageInput) {
            this.messageInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.sendUserMessage(this.messageInput.value);
                    this.messageInput.value = '';
                }
            });
        }
    }

    async loadData() {
        try {
            // Load places data
            const placesResponse = await fetch(`${this.baseURL}/api/places`);
            this.data.places = await placesResponse.json();
            
            this.addMessage("Welcome to Sindhudurg Travel Guide! 🌊", true, 0);
            this.addMessage("I'm here to help you explore beautiful destinations, find hotels, and plan your trip to Sindhudurg. How can I assist you today?", true, 500);
            
            // Show main menu after loading
            setTimeout(() => {
                this.showMainMenu();
            }, 1500);
            
        } catch (error) {
            console.error('Error loading data:', error);
            this.addMessage("I'm having trouble loading the travel data. Please try again later.", true, 0);
        }
    }

    async fetchHotels(placeId) {
        try {
            const response = await fetch(`${this.baseURL}/api/hotels/${placeId}`);
            return await response.json();
        } catch (error) {
            console.error('Error fetching hotels:', error);
            return [];
        }
    }

    async fetchRailways(placeId) {
        try {
            const response = await fetch(`${this.baseURL}/api/railways/${placeId}`);
            return await response.json();
        } catch (error) {
            console.error('Error fetching railway info:', error);
            return {};
        }
    }

    showTyping() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'flex mb-4 message-enter';
        typingDiv.id = 'typingIndicator';
        
        typingDiv.innerHTML = `
            <div class="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white mr-3 flex-shrink-0">
                <i class="fas fa-robot text-sm"></i>
            </div>
            <div class="bg-white px-4 py-3 rounded-2xl rounded-bl-none shadow-sm border border-gray-200">
                <div class="typing-dots flex space-x-1">
                    <span class="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <span class="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <span class="w-2 h-2 bg-blue-500 rounded-full"></span>
                </div>
            </div>
        `;
        
        this.chatMessages.appendChild(typingDiv);
        this.scrollToBottom();
    }

    hideTyping() {
        const typing = document.getElementById('typingIndicator');
        if (typing) {
            typing.remove();
        }
    }

    addMessage(content, isBot = true, delay = 800) {
        return new Promise((resolve) => {
            if (isBot && delay > 0) {
                this.showTyping();
            }
            
            setTimeout(() => {
                if (isBot) {
                    this.hideTyping();
                }
                
                const messageDiv = document.createElement('div');
                messageDiv.className = `flex mb-4 message-enter ${isBot ? '' : 'justify-end'}`;
                
                if (isBot) {
                    messageDiv.innerHTML = `
                        <div class="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white mr-3 flex-shrink-0">
                            <i class="fas fa-robot text-sm"></i>
                        </div>
                        <div class="bg-white px-4 py-3 rounded-2xl rounded-bl-none shadow-sm border border-gray-200 max-w-[85%]">
                            ${content}
                        </div>
                    `;
                } else {
                    messageDiv.innerHTML = `
                        <div class="bg-blue-600 text-white px-4 py-3 rounded-2xl rounded-br-none shadow-sm max-w-[85%]">
                            ${content}
                        </div>
                        <div class="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center text-white ml-3 flex-shrink-0">
                            <i class="fas fa-user text-sm"></i>
                        </div>
                    `;
                }
                
                this.chatMessages.appendChild(messageDiv);
                this.scrollToBottom();
                
                // Add to conversation history
                this.conversationHistory.push({
                    content,
                    isBot,
                    timestamp: new Date()
                });
                
                resolve();
            }, delay);
        });
    }

    scrollToBottom() {
        setTimeout(() => {
            this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
        }, 100);
    }

    updateQuickActions(actions) {
        if (!this.quickActions) return;
        
        if (!actions || actions.length === 0) {
            this.quickActions.style.display = 'none';
            return;
        }
        
        this.quickActions.style.display = 'block';
        this.quickActions.innerHTML = `
            <div class="flex flex-wrap gap-2 justify-center">
                ${actions.map(action => `
                    <button onclick="chatbot.handleQuickAction('${action.id}')" 
                            class="${action.class || 'bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200'} 
                                   px-3 py-2 rounded-lg text-sm transition-colors duration-200 flex items-center">
                        ${action.icon ? `<i class="${action.icon} mr-2"></i>` : ''}
                        ${action.text}
                    </button>
                `).join('')}
            </div>
        `;
    }

    async handleQuickAction(actionId) {
        console.log('Handling action:', actionId);
        
        switch (actionId) {
            case 'places':
                await this.showCategories();
                break;
            case 'hotels':
                await this.showHotelCategories();
                break;
            case 'transport':
                await this.showTransportInfo();
                break;
            case 'back':
                await this.showCategories();
                break;
            case 'menu':
                await this.showMainMenu();
                break;
            default:
                // Handle dynamic actions
                if (actionId.startsWith('category_')) {
                    const category = actionId.replace('category_', '');
                    await this.showPlaces(category);
                } 
                else if (actionId.startsWith('place_')) {
                    const placeId = actionId.replace('place_', '');
                    await this.showPlaceDetails(placeId);
                }
                else if (actionId.startsWith('hotels_')) {
                    const placeId = actionId.replace('hotels_', '');
                    await this.showHotels(placeId);
                }
                else if (actionId.startsWith('transport_')) {
                    const placeId = actionId.replace('transport_', '');
                    await this.showTransportation(placeId);
                }
                else if (actionId.startsWith('nearby_')) {
                    const placeId = actionId.replace('nearby_', '');
                    await this.showNearby(placeId);
                }
        }
    }

    async showMainMenu() {
        await this.addMessage("What would you like to explore in Sindhudurg?", true);
        
        this.updateQuickActions([
            { id: 'places', text: '🗺️ Explore Places', icon: 'fas fa-map-marker-alt' },
            { id: 'hotels', text: '🏨 Find Hotels', icon: 'fas fa-hotel' },
            { id: 'transport', text: '🚉 Transportation', icon: 'fas fa-train' }
        ]);
        
        this.currentState = 'main_menu';
    }

    async showCategories() {
        await this.addMessage("Choose a category to explore Sindhudurg's amazing destinations:", true);
        
        const categories = [...new Set(this.data.places.map(place => place.category))];
        
        const categoryActions = categories.map(category => ({
            id: `category_${category}`,
            text: this.getCategoryIcon(category) + ' ' + this.formatCategoryName(category),
            class: 'bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200'
        }));
        
        categoryActions.push(
            { id: 'menu', text: '🏠 Main Menu', class: 'bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200' }
        );
        
        this.updateQuickActions(categoryActions);
        this.currentState = 'categories';
    }

    getCategoryIcon(category) {
        const icons = {
            'beaches': '🏖️',
            'historical': '🏯',
            'devotional': '🕉️',
            'tourist': '📸'
        };
        return icons[category] || '📍';
    }

    formatCategoryName(category) {
        const names = {
            'beaches': 'Beaches',
            'historical': 'Historical',
            'devotional': 'Spiritual',
            'tourist': 'Tourist Spots'
        };
        return names[category] || category;
    }

    async showPlaces(category) {
        await this.addMessage(this.formatCategoryName(category), false);
        
        const places = this.data.places.filter(place => place.category === category);
        
        if (places.length === 0) {
            await this.addMessage("No places found in this category. Let me show you all destinations.");
            this.showAllPlaces();
            return;
        }

        await this.addMessage(`Here are ${places.length} ${this.formatCategoryName(category).toLowerCase()} in Sindhudurg:`);

        const placesHTML = places.map(place => `
            <div class="bg-white rounded-lg border border-gray-200 p-4 mb-3 cursor-pointer hover:shadow-md transition-shadow duration-200" 
                 onclick="chatbot.showPlaceDetails('${place.id}')">
                <div class="flex items-start justify-between">
                    <div class="flex-1">
                        <h4 class="font-semibold text-gray-800 mb-1">${place.name}</h4>
                        <p class="text-sm text-gray-600 mb-2">${place.teaser}</p>
                        <div class="flex items-center text-xs text-gray-500">
                            <span class="bg-blue-100 text-blue-800 px-2 py-1 rounded">${this.formatCategoryName(place.category)}</span>
                        </div>
                    </div>
                    ${place.thumbnail ? `<img src="${place.thumbnail}" alt="${place.name}" class="w-16 h-16 object-cover rounded-lg ml-3">` : ''}
                </div>
            </div>
        `).join('');

        await this.addMessage(`<div class="space-y-3">${placesHTML}</div>`);

        this.updateQuickActions([
            { id: 'back', text: '← Categories', class: 'bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200' },
            { id: 'menu', text: '🏠 Main Menu', class: 'bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200' }
        ]);
        
        this.currentCategory = category;
    }

    async showAllPlaces() {
        const placesHTML = this.data.places.map(place => `
            <div class="bg-white rounded-lg border border-gray-200 p-4 mb-3 cursor-pointer hover:shadow-md transition-shadow duration-200" 
                 onclick="chatbot.showPlaceDetails('${place.id}')">
                <div class="flex items-start justify-between">
                    <div class="flex-1">
                        <h4 class="font-semibold text-gray-800 mb-1">${place.name}</h4>
                        <p class="text-sm text-gray-600 mb-2">${place.teaser}</p>
                        <div class="flex items-center text-xs text-gray-500">
                            <span class="bg-blue-100 text-blue-800 px-2 py-1 rounded">${this.formatCategoryName(place.category)}</span>
                        </div>
                    </div>
                    ${place.thumbnail ? `<img src="${place.thumbnail}" alt="${place.name}" class="w-16 h-16 object-cover rounded-lg ml-3">` : ''}
                </div>
            </div>
        `).join('');

        await this.addMessage(`<div class="space-y-3">${placesHTML}</div>`);

        this.updateQuickActions([
            { id: 'back', text: '← Categories', class: 'bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200' },
            { id: 'menu', text: '🏠 Main Menu', class: 'bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200' }
        ]);
    }

    async showPlaceDetails(placeId) {
        const place = this.data.places.find(p => p.id === placeId);
        if (!place) {
            await this.addMessage("Sorry, I couldn't find information about this place.");
            return;
        }

        await this.addMessage(place.name, false);
        this.currentPlace = place;

        let detailsHTML = `
            <div class="space-y-4">
                ${place.thumbnail ? `<img src="${place.thumbnail}" alt="${place.name}" class="w-full h-48 object-cover rounded-lg shadow-md">` : ''}
                <div class="space-y-3">
                    <p class="text-gray-700 leading-relaxed">${place.description}</p>
        `;

        // Add additional details if available
        if (place.best_time) {
            detailsHTML += `
                <div class="bg-blue-50 rounded-lg p-3 border border-blue-200">
                    <strong>🕒 Best Time to Visit:</strong> ${place.best_time}
                </div>
            `;
        }

        if (place.entry_fee) {
            detailsHTML += `
                <div class="bg-green-50 rounded-lg p-3 border border-green-200">
                    <strong>💰 Entry Fee:</strong> ${place.entry_fee}
                </div>
            `;
        }

        if (place.water_sports && place.water_sports.length > 0) {
            detailsHTML += `
                <div class="bg-purple-50 rounded-lg p-3 border border-purple-200">
                    <strong>🏄 Water Sports:</strong> ${place.water_sports.join(', ')}
                </div>
            `;
        }

        detailsHTML += `</div></div>`;

        await this.addMessage(detailsHTML);

        this.updateQuickActions([
            { id: `hotels_${placeId}`, text: '🏨 Hotels Nearby', icon: 'fas fa-hotel', class: 'bg-green-50 hover:bg-green-100 text-green-700 border border-green-200' },
            { id: `transport_${placeId}`, text: '🚉 How to Reach', icon: 'fas fa-train', class: 'bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200' },
            { id: `nearby_${placeId}`, text: '🧭 Nearby Places', icon: 'fas fa-map-signs', class: 'bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200' },
            { id: 'back', text: '← Back', class: 'bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200' },
            { id: 'menu', text: '🏠 Main Menu', class: 'bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200' }
        ]);
    }

    async showHotels(placeId) {
        await this.addMessage("Hotels Nearby", false);
        
        const hotels = await this.fetchHotels(placeId);
        const place = this.data.places.find(p => p.id === placeId);

        if (hotels.length === 0) {
            await this.addMessage(`No hotel information available for ${place?.name}. You can check online booking platforms for more options.`);
        } else {
            const hotelsHTML = hotels.map(hotel => `
                <div class="bg-white rounded-lg border border-gray-200 p-4 mb-3">
                    <div class="flex justify-between items-start mb-2">
                        <h4 class="font-semibold text-gray-800">${hotel.name}</h4>
                        <span class="text-green-600 font-semibold">${hotel.price_range}</span>
                    </div>
                    <p class="text-sm text-gray-600 mb-1">📍 ${hotel.distance} away</p>
                    <p class="text-sm text-gray-700 mb-2">${hotel.description}</p>
                    <div class="flex items-center justify-between text-sm">
                        <div class="flex items-center">
                            <span class="text-yellow-500">⭐ ${hotel.rating}</span>
                            <span class="text-gray-500 ml-2">(${hotel.reviews} reviews)</span>
                        </div>
                        ${hotel.contact ? `<span class="text-blue-600 text-xs">${hotel.contact}</span>` : ''}
                    </div>
                    ${hotel.amenities ? `
                        <div class="mt-2 flex flex-wrap gap-1">
                            ${hotel.amenities.map(amenity => `
                                <span class="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">${amenity}</span>
                            `).join('')}
                        </div>
                    ` : ''}
                </div>
            `).join('');

            await this.addMessage(`<div class="space-y-3"><h3 class="font-semibold text-lg mb-3">Hotels near ${place?.name}</h3>${hotelsHTML}</div>`);
        }

        this.updateQuickActions([
            { id: `place_${placeId}`, text: '← Back to Place', class: 'bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200' },
            { id: 'menu', text: '🏠 Main Menu', class: 'bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200' }
        ]);
    }

    async showTransportation(placeId) {
        await this.addMessage("How to Reach", false);
        
        const railway = await this.fetchRailways(placeId);
        const place = this.data.places.find(p => p.id === placeId);

        if (!railway || !railway.name) {
            await this.addMessage("Transportation information for this destination is coming soon!");
        } else {
            const transportHTML = `
                <div class="bg-blue-50 rounded-lg p-4 border border-blue-200">
                    <h4 class="font-semibold text-lg mb-3 flex items-center">
                        <i class="fas fa-train mr-2"></i>Nearest Railway Station
                    </h4>
                    <div class="space-y-2">
                        <p><strong>${railway.name}</strong> ${railway.station_code ? `<span class="text-sm text-gray-600">(${railway.station_code})</span>` : ''}</p>
                        <p class="text-sm">📍 Distance: ${railway.distance}</p>
                        <p class="text-sm">⏱️ Travel Time: ${railway.travel_time}</p>
                        <p class="text-sm mt-2">${railway.description}</p>
                        ${railway.trains && railway.trains.length > 0 ? `
                            <div class="mt-3">
                                <p class="text-sm font-semibold mb-1">Popular Trains:</p>
                                <div class="flex flex-wrap gap-1">
                                    ${railway.trains.map(train => `
                                        <span class="bg-white text-blue-700 px-2 py-1 rounded text-xs border border-blue-200">${train}</span>
                                    `).join('')}
                                </div>
                            </div>
                        ` : ''}
                    </div>
                </div>
            `;

            await this.addMessage(transportHTML);
        }

        this.updateQuickActions([
            { id: `place_${placeId}`, text: '← Back to Place', class: 'bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200' },
            { id: 'menu', text: '🏠 Main Menu', class: 'bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200' }
        ]);
    }

    async showNearby(placeId) {
        await this.addMessage("Nearby Attractions", false);
        
        const place = this.data.places.find(p => p.id === placeId);
        
        if (!place || !place.nearby_attractions || place.nearby_attractions.length === 0) {
            await this.addMessage("No nearby attractions information available for this location.");
        } else {
            // Find nearby places
            const nearbyPlaces = place.nearby_attractions
                .map(id => this.data.places.find(p => p.id === id))
                .filter(p => p);

            if (nearbyPlaces.length === 0) {
                await this.addMessage("No nearby attractions found in the database.");
            } else {
                const nearbyHTML = nearbyPlaces.map(nearby => `
                    <div class="bg-white rounded-lg border border-gray-200 p-3 mb-2 cursor-pointer hover:shadow-md transition-shadow duration-200" 
                         onclick="chatbot.showPlaceDetails('${nearby.id}')">
                        <strong>${nearby.name}</strong>
                        <p class="text-sm text-gray-600 mt-1">${nearby.teaser}</p>
                        <span class="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">${this.formatCategoryName(nearby.category)}</span>
                    </div>
                `).join('');

                await this.addMessage(`<div class="space-y-2"><h4 class="font-semibold">Attractions near ${place.name}:</h4>${nearbyHTML}</div>`);
            }
        }

        this.updateQuickActions([
            { id: `place_${placeId}`, text: '← Back to Place', class: 'bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200' },
            { id: 'menu', text: '🏠 Main Menu', class: 'bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200' }
        ]);
    }

    async showHotelCategories() {
        await this.addMessage("Find Hotels", false);
        await this.addMessage("Choose a destination to find hotels and resorts:");
        
        // Show popular places for hotels
        const popularPlaces = this.data.places.slice(0, 6);
        
        const placeActions = popularPlaces.map(place => ({
            id: `hotels_${place.id}`,
            text: place.name,
            class: 'bg-green-50 hover:bg-green-100 text-green-700 border border-green-200'
        }));
        
        placeActions.push(
            { id: 'menu', text: '🏠 Main Menu', class: 'bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200' }
        );
        
        this.updateQuickActions(placeActions);
    }

    async showTransportInfo() {
        await this.addMessage("Transportation Guide", false);
        await this.addMessage(`
            <div class="space-y-4">
                <div class="bg-blue-50 rounded-lg p-4 border border-blue-200">
                    <h4 class="font-semibold text-lg mb-2">🚉 Konkan Railway</h4>
                    <p class="text-sm">Sindhudurg is well-connected by the scenic Konkan Railway route. Major stations include:</p>
                    <ul class="list-disc list-inside text-sm mt-2 space-y-1">
                        <li><strong>Kudal (KUDL)</strong> - Gateway to Sindhudurg Fort & Tarkarli</li>
                        <li><strong>Sawantwadi Road (SWV)</strong> - For backwaters and northern areas</li>
                        <li><strong>Kankavli (KKW)</strong> - Central location</li>
                    </ul>
                </div>
                
                <div class="bg-green-50 rounded-lg p-4 border border-green-200">
                    <h4 class="font-semibold text-lg mb-2">🚗 Road Connectivity</h4>
                    <p class="text-sm">Well-connected by NH66 with regular bus services from major cities like Mumbai, Pune, and Goa.</p>
                </div>
            </div>
        `);
        
        this.updateQuickActions([
            { id: 'places', text: '🗺️ Explore Places', class: 'bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200' },
            { id: 'menu', text: '🏠 Main Menu', class: 'bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200' }
        ]);
    }

    async sendUserMessage(message) {
        if (!message.trim()) return;
        
        await this.addMessage(message, false, 0);
        
        // Simple keyword-based responses
        const lowerMessage = message.toLowerCase();
        
        if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
            await this.addMessage("Hello! 👋 Ready to explore Sindhudurg? Choose an option below to get started!");
            this.showMainMenu();
        } else if (lowerMessage.includes('beach')) {
            await this.showPlaces('beaches');
        } else if (lowerMessage.includes('fort') || lowerMessage.includes('historical')) {
            await this.showPlaces('historical');
        } else if (lowerMessage.includes('temple') || lowerMessage.includes('spiritual')) {
            await this.showPlaces('devotional');
        } else if (lowerMessage.includes('hotel') || lowerMessage.includes('stay') || lowerMessage.includes('accommodation')) {
            await this.showHotelCategories();
        } else if (lowerMessage.includes('train') || lowerMessage.includes('railway') || lowerMessage.includes('transport')) {
            await this.showTransportInfo();
        } else if (lowerMessage.includes('thank')) {
            await this.addMessage("You're welcome! 😊 Is there anything else I can help you with?");
            this.showMainMenu();
        } else {
            await this.addMessage("I understand you're looking for information about: \"" + message + "\". Let me help you explore Sindhudurg!");
            await this.showMainMenu();
        }
    }
}

// Make chatbot globally available
window.chatbot = new SindhudurgChatbot();

// Global functions for HTML onclick handlers
window.handleQuickAction = (actionId) => {
    window.chatbot.handleQuickAction(actionId);
};

window.sendMessage = () => {
    const input = document.getElementById('messageInput');
    if (input && input.value.trim()) {
        window.chatbot.sendUserMessage(input.value.trim());
        input.value = '';
    }
};

window.handleKeyPress = (event) => {
    if (event.key === 'Enter') {
        window.sendMessage();
    }
};