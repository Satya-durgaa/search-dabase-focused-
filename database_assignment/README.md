# Zeerostock Inventory Database Assignment

A Node.js/Express and SQLite backend for managing suppliers and their surplus inventory.

## Setup

1.  **Install Dependencies**:
    ```bash
    npm install
    ```
2.  **Start the Server**:
    ```bash
    npm start
    ```
    The server will run on `http://localhost:3001`.

## API Documentation

### POST /supplier
Creates a new supplier.
- **Body**: `{ "name": "Supplier Name", "city": "City Name" }`

### POST /inventory
Adds an item to a supplier's inventory.
- **Body**: `{ "supplier_id": 1, "product_name": "Item", "quantity": 10, "price": 50.0 }`
- **Validation**: 
    - `quantity` must be ≥ 0.
    - `price` must be > 0.
    - `supplier_id` must exist in the `Suppliers` table.

### GET /inventory
Returns all inventory grouped by supplier, sorted by total inventory value (quantity × price) in descending order.

## Database Schema

### Suppliers Table
| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | INTEGER | PRIMARY KEY, AUTOINCREMENT |
| `name` | TEXT | NOT NULL |
| `city` | TEXT | NOT NULL |

### Inventory Table
| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | INTEGER | PRIMARY KEY, AUTOINCREMENT |
| `supplier_id` | INTEGER | NOT NULL, FOREIGN KEY (Suppliers.id) |
| `product_name`| TEXT | NOT NULL |
| `quantity` | INTEGER | NOT NULL, DEFAULT 0, CHECK (quantity >= 0) |
| `price` | REAL | NOT NULL, CHECK (price > 0) |

## Implementation Choices

### Why SQL (SQLite)?
I chose **SQLite** for this assignment because:
1.  **Relational Nature**: The project requires strict relationships (One Supplier -> Many Inventory Items), which SQL databases are designed to handle with integrity.
2.  **ACID Compliance**: It ensures that inventory additions are atomic and consistent.
3.  **Portability**: As a file-based database, it requires no installation or configuration from the user's end, making it ideal for demonstration and testing.

### Optimization Suggestion: Indexing
One critical optimization for this dataset would be adding an **index on the `supplier_id` column** in the `Inventory` table.

```sql
CREATE INDEX idx_inventory_supplier_id ON Inventory(supplier_id);
```

**Why?**
Our main data retrieval involves a `JOIN` on the `supplier_id`. Without an index, the database would have to perform a full table scan of the `Inventory` table for every supplier. As the dataset grows, this index significantly speeds up JOIN operations and GROUP BY clauses, reducing query time from linear `O(N)` to logarithmic `O(log N)` complexity.
