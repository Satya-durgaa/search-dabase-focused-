// DOM Elements
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const minPriceInput = document.getElementById('minPrice');
const maxPriceInput = document.getElementById('maxPrice');
const priceError = document.getElementById('priceError');
const inventoryList = document.getElementById('inventoryList');
const noResults = document.getElementById('noResults');
const resultCount = document.getElementById('resultCount');

// State
let allItemsCount = 0;

// Debounce helper to limit API calls while typing
function debounce(func, delay) {
    let timeout;
    return function (...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), delay);
    };
}

// Format currency
const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
});

// Fetch and render data
async function fetchResults() {
    const q = searchInput.value.trim();
    const category = categoryFilter.value;
    const minPrice = parseFloat(minPriceInput.value);
    const maxPrice = parseFloat(maxPriceInput.value);

    // Basic validation for price range
    if (!isNaN(minPrice) && !isNaN(maxPrice) && minPrice > maxPrice) {
        priceError.classList.remove('hidden');
        // Do not block fetch, just show warning, or we can choose to block
        // Let's block it so we don't query invalid states
        return;
    } else {
        priceError.classList.add('hidden');
    }

    try {
        // Build query string
        const params = new URLSearchParams();
        if (q) params.append('q', q);
        if (category && category !== 'All') params.append('category', category);
        if (!isNaN(minPrice)) params.append('minPrice', minPrice);
        if (!isNaN(maxPrice)) params.append('maxPrice', maxPrice);

        const response = await fetch(`/search?${params.toString()}`);
        if (!response.ok) throw new Error('Failed to fetch data');
        
        const data = await response.json();
        renderResults(data, params.toString().length === 0);
    } catch (error) {
        console.error('Error fetching search results:', error);
        resultCount.textContent = "Error loading results";
    }
}

// Render the UI
function renderResults(data, isInitialLoad = false) {
    // Clear list
    inventoryList.innerHTML = '';
    
    // Update count text
    if (isInitialLoad) {
        allItemsCount = data.length;
        resultCount.textContent = `Showing all items (${data.length})`;
    } else {
        resultCount.textContent = `Found ${data.length} result(s)`;
    }

    // Show no results state
    if (data.length === 0) {
        inventoryList.classList.add('hidden');
        noResults.classList.remove('hidden');
        return;
    }

    // Show grid
    inventoryList.classList.remove('hidden');
    noResults.classList.add('hidden');

    // Populate grid
    data.forEach(item => {
        const card = document.createElement('div');
        card.className = 'item-card';

        card.innerHTML = `
            <div class="img-container">
                <img src="${item.imageUrl}" alt="${item.name}" loading="lazy">
            </div>
            <div class="item-card-body">
                <div class="item-category">${item.category}</div>
                <div class="item-name">${item.name}</div>
                <div class="item-description" title="${item.description}">
                    ${item.description}
                </div>
                <div class="item-footer">
                    <div class="item-price">${formatter.format(item.price)}</div>
                    <div class="item-stock">${item.stock} in stock</div>
                </div>
            </div>
        `;
        inventoryList.appendChild(card);
    });
}

// Event Listeners
const debouncedFetch = debounce(fetchResults, 300);

searchInput.addEventListener('input', debouncedFetch);
categoryFilter.addEventListener('change', fetchResults); // Selects don't need debounce
minPriceInput.addEventListener('input', debouncedFetch);
maxPriceInput.addEventListener('input', debouncedFetch);

// Initial load
document.addEventListener('DOMContentLoaded', fetchResults);
