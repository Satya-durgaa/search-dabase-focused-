const http = require('http');

const post = (path, data) => {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3001,
            path: path,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => resolve(JSON.parse(body)));
        });

        req.on('error', (e) => reject(e));
        req.write(JSON.stringify(data));
        req.end();
    });
};

const get = (path) => {
    return new Promise((resolve, reject) => {
        http.get(`http://localhost:3001${path}`, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => resolve(JSON.parse(body)));
        }).on('error', (e) => reject(e));
    });
};

async function test() {
    try {
        console.log('--- Testing Suppliers ---');
        const s1 = await post('/supplier', { name: "Global Electronics", city: "San Francisco" });
        console.log('Supplier 1 created:', s1);
        const s2 = await post('/supplier', { name: "Oceanic Furniture", city: "Miami" });
        console.log('Supplier 2 created:', s2);

        console.log('\n--- Testing Inventory ---');
        await post('/inventory', { supplier_id: s1.id, product_name: "ThinkPad T14", quantity: 10, price: 1200 });
        await post('/inventory', { supplier_id: s2.id, product_name: "Office Chair", quantity: 50, price: 150 });
        await post('/inventory', { supplier_id: s1.id, product_name: "USB-C Hub", quantity: 100, price: 45 });
        console.log('Inventory items created.');

        console.log('\n--- Testing Aggregate Query (GET /inventory) ---');
        const inventory = await get('/inventory');
        console.log(JSON.stringify(inventory, null, 2));

        console.log('\n--- Testing Validations ---');
        try {
            await post('/inventory', { supplier_id: s1.id, product_name: "Invalid", quantity: -1, price: 50 });
        } catch (e) {
            console.log('Negative quantity rejected (expected)');
        }

        process.exit(0);
    } catch (error) {
        console.error('Test failed:', error);
        process.exit(1);
    }
}

test();
