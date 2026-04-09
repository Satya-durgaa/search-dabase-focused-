# Zeerostock Inventory Search

This is a full-stack inventory search application built using Node.js/Express for the backend and a highly polished, aesthetic HTML/CSS/JS interface for the frontend. Features modern glassmorphism, responsive design, and smooth animations.

## Getting Started

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Run the Server:**
   ```bash
   npm start
   ```

3. **Open the browser:**
   Navigate to `http://localhost:3000` to view the search interface.

## Search Logic Explanation

The search logic is executed on the Express server within `GET /search`. Here is how the filters are evaluated in sequence over the mock in-memory dataset:
1. **Query (`q`)**: Performs a case-insensitive `String.includes()` match against the product name.
2. **Category (`category`)**: Performs an exact match against the selected category.
3. **Price Range (`minPrice` / `maxPrice`)**: Filters items based on numeric thresholds. If `minPrice` or `maxPrice` is empty, that particular threshold is ignored. 
4. **Debouncing**: On the frontend, real-time typing events are debounced (delayed by 300ms) to ensure we don't bombard the server with requests on every keystroke.

## Performance Improvements for Large Datasets

While an in-memory array filtering approach is suitable for 10-15 records, it will not scale appropriately as the dataset grows to thousands of records. 

### Recommendation: Relational Database with Indexing & Full-Text Search
If the dataset becomes large, the most impactful performance improvement would be to migrate the data storage to a relational database like **PostgreSQL** and implement **Full-Text Search**. 

By creating indices on the `category` and `price` columns, as well as a GIN index on a `tsvector` representation of the `name` column:
- We can delegate the filtering logic to the database layer, which is fundamentally optimized for querying massive bodies of structured data.
- It removes the memory constraints of loading the entire dataset into the Node application state.
- Query execution speeds would be cut down significantly compared to an iterative `O(N)` loop on an array of arbitrary size.
