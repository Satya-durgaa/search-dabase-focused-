const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// Load in-memory data
const inventoryData = JSON.parse(fs.readFileSync(path.join(__dirname, 'data.json'), 'utf8'));

app.get('/search', (req, res) => {
    let { q, category, minPrice, maxPrice } = req.query;
    
    let results = inventoryData;

    // Apply q -> product name (partial match, case-insensitive)
    if (q) {
        const queryLower = q.toLowerCase();
        results = results.filter(item => 
            item.name.toLowerCase().includes(queryLower)
        );
    }

    // Apply category filter (exact match, but we can do case-insensitive just to be safe)
    if (category && category !== 'All') {
        const categoryLower = category.toLowerCase();
        results = results.filter(item => 
            item.category.toLowerCase() === categoryLower
        );
    }

    // Apply minPrice filter
    if (minPrice) {
        const min = parseFloat(minPrice);
        if (!isNaN(min)) {
            results = results.filter(item => item.price >= min);
        }
    }

    // Apply maxPrice filter
    if (maxPrice) {
        const max = parseFloat(maxPrice);
        if (!isNaN(max)) {
            results = results.filter(item => item.price <= max);
        }
    }

    // Return all matched results (or all if no filters applied)
    res.json(results);
});

// Export for Vercel
module.exports = app;

if (process.env.NODE_ENV !== 'production') {
    app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
    });
}

