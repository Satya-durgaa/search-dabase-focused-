const express = require('express');
const bodyParser = require('body-parser');
const db = require('./database');

const app = express();
const PORT = 3001; // Using a different port from the search assignment

app.use(bodyParser.json());

// Enable Foreign Keys in SQLite
db.run("PRAGMA foreign_keys = ON;");

// POST /supplier
app.post('/supplier', (req, res) => {
    const { name, city } = req.body;
    
    if (!name || !city) {
        return res.status(400).json({ error: 'Name and City are required.' });
    }

    const query = `INSERT INTO Suppliers (name, city) VALUES (?, ?)`;
    db.run(query, [name, city], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ id: this.lastID, name, city });
    });
});

// POST /inventory
app.post('/inventory', (req, res) => {
    const { supplier_id, product_name, quantity, price } = req.body;

    // Basic Validation
    if (!supplier_id || !product_name || quantity === undefined || price === undefined) {
        return res.status(400).json({ error: 'All fields (supplier_id, product_name, quantity, price) are required.' });
    }

    if (quantity < 0) {
        return res.status(400).json({ error: 'Quantity must be greater than or equal to 0.' });
    }

    if (price <= 0) {
        return res.status(400).json({ error: 'Price must be greater than 0.' });
    }

    // Insert into Inventory
    // Note: SQLite will return an error if supplier_id doesn't exist because of foreign_key PRAGMA
    const query = `INSERT INTO Inventory (supplier_id, product_name, quantity, price) VALUES (?, ?, ?, ?)`;
    db.run(query, [supplier_id, product_name, quantity, price], function(err) {
        if (err) {
            // Check for foreign key constraint failure
            if (err.message.includes('FOREIGN KEY constraint failed')) {
                return res.status(400).json({ error: 'Invalid supplier_id. Supplier does not exist.' });
            }
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ 
            id: this.lastID, 
            supplier_id, 
            product_name, 
            quantity, 
            price 
        });
    });
});

/**
 * GET /inventory
 * One Required Query Return:
 * All inventory grouped by supplier, sorted by total inventory value (quantity × price)
 */
app.get('/inventory', (req, res) => {
    const query = `
        SELECT 
            s.id AS supplier_id,
            s.name AS supplier_name,
            s.city AS supplier_city,
            json_group_array(
                json_object(
                    'product_id', i.id,
                    'product_name', i.product_name,
                    'quantity', i.quantity,
                    'price', i.price,
                    'value', i.quantity * i.price
                )
            ) AS products,
            SUM(i.quantity * i.price) AS total_inventory_value
        FROM Suppliers s
        JOIN Inventory i ON s.id = i.supplier_id
        GROUP BY s.id
        ORDER BY total_inventory_value DESC
    `;

    db.all(query, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        // Parsing the JSON strings from json_group_array
        const result = rows.map(row => ({
            ...row,
            products: JSON.parse(row.products)
        }));

        res.json(result);
    });
});

// Export for Vercel
module.exports = app;

if (process.env.NODE_ENV !== 'production') {
    app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
    });
}

