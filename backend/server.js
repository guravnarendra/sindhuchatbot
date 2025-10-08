const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Helper function to read JSON files
const readJSONFile = (filename) => {
    try {
        const filePath = path.join(__dirname, 'data', filename);
        const data = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error(`Error reading ${filename}:`, error);
        return {};
    }
};

// API Routes
app.get('/api/places', (req, res) => {
    const places = readJSONFile('places.json');
    res.json(places);
});

app.get('/api/hotels/:placeId', (req, res) => {
    const hotels = readJSONFile('hotels.json');
    const placeHotels = hotels[req.params.placeId] || [];
    res.json(placeHotels);
});

app.get('/api/railways/:placeId', (req, res) => {
    const railways = readJSONFile('railways.json');
    const railwayInfo = railways[req.params.placeId] || {};
    res.json(railwayInfo);
});

// Serve frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.get('/chat', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/chat.html'));
});

// Health check
app.get('/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        service: 'Sindhudurg Travel Chatbot',
        timestamp: new Date().toISOString()
    });
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});