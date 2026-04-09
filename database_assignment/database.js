const sqlite3 = require('sqlite3').verbose();

// Use in-memory database for Vercel serverless compatibility.
// On local development, data persists per process; on Vercel it resets per invocation.
const db = new sqlite3.Database(':memory:', (err) => {
    if (err) {
        console.error('Error creating in-memory database:', err.message);
        return;
    }
    console.log('Connected to in-memory SQLite database.');
});

db.serialize(() => {
    db.run("PRAGMA foreign_keys = ON;");

    // Create Suppliers table
    db.run(`
        CREATE TABLE IF NOT EXISTS Suppliers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            city TEXT NOT NULL
        )
    `);

    // Create Inventory table with FK constraint
    db.run(`
        CREATE TABLE IF NOT EXISTS Inventory (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            supplier_id INTEGER NOT NULL,
            product_name TEXT NOT NULL,
            quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
            price REAL NOT NULL CHECK (price > 0),
            FOREIGN KEY (supplier_id) REFERENCES Suppliers(id)
        )
    `);

    // Index on supplier_id for faster JOINs (as noted in README optimization)
    db.run(`CREATE INDEX IF NOT EXISTS idx_inventory_supplier_id ON Inventory(supplier_id)`);
});

module.exports = db;
