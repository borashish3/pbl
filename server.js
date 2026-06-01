// server.js
const express = require('express');
const cors = require('cors');

const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// --- IN-MEMORY DATA STORAGE ---
// This acts as our "database". Data resets when the server restarts.

let menuItems = [
    { id: 1, name: 'Classic Burger', price: 40, category: 'Fast Food', description: 'Juicy chicken patty with fresh lettuce and cheese.', img: 'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?w=600&auto=format&fit=crop&q=60' },
    { id: 2, name: 'Fried Rice', price: 40, category: 'Fast Food', description: 'Spicy fried rice', img: 'https://plus.unsplash.com/premium_photo-1694141252774-c937d97641da?w=600&auto=format&fit=crop&q=60' },
    { id: 3, name: 'Cold Coffee', price: 40, category: 'Beverages', description: 'Rich espresso with steamed milk foam.', img: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600&auto=format&fit=crop&q=60' },
    { id: 4, name: 'Veg Thali', price: 80, category: 'Meals', description: 'Complete meal with roti, dal, rice, and sabzi.', img: 'https://media.istockphoto.com/id/1319450453/photo/indian-veg-meal-menu-stock-image.webp?a=1&b=1&s=612x612&w=0&k=20&c=O1Gx9rMVWWkvEq-ZupAcL0vzBqvpdaXVABYR2sbAZcQ=' }
];

let orders = [];

// Helper to generate unique IDs
const generateId = (array) => {
    if (array.length === 0) return 1;
    return Math.max(...array.map(item => item.id)) + 1;
};

// --- API ROUTES ---

// 1. Get all menu items
app.get('/api/menu', (req, res) => {
    res.json(menuItems);
});

// 2. Add a new menu item (Admin)
app.post('/api/menu', (req, res) => {
    const { name, price, category, description, img } = req.body;
    
    const newItem = {
        id: generateId(menuItems),
        name,
        price: Number(price),
        category,
        description,
        img
    };
    
    menuItems.push(newItem);
    res.status(201).json({ message: 'Item added successfully', id: newItem.id });
});

// 3. Delete a menu item (Admin)
app.delete('/api/menu/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const initialLength = menuItems.length;
    
    menuItems = menuItems.filter(item => item.id !== id);
    
    if (menuItems.length < initialLength) {
        res.json({ message: 'Item deleted successfully' });
    } else {
        res.status(404).json({ message: 'Item not found' });
    }
});

// 4. Place a new order (User Checkout)
app.post('/api/orders', (req, res) => {
    const { student_name, student_id, payment_method, total_amount, items } = req.body;
    
    const newOrder = {
        id: generateId(orders),
        student_name,
        student_id,
        payment_method,
        total_amount,
        items,
        order_status: 'Pending',
        created_at: new Date().toLocaleString()
    };
    
    orders.push(newOrder);
    res.status(201).json({ message: 'Order placed successfully', orderId: newOrder.id });
});

// 5. Get all orders (Admin)
app.get('/api/orders', (req, res) => {
    // Return orders in reverse order (newest first) to mimic standard database behavior
    const reversedOrders = [...orders].reverse();
    res.json(reversedOrders);
});

// Start the server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
    console.log(`In-memory database initialized with ${menuItems.length} menu items.`);
});