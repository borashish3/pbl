// --- ADMIN AUTHENTICATION ---
const adminPassword = prompt("Please enter the Admin Password:");

// Change "admin123" to whatever password you want
if (adminPassword !== "admin123") {
    alert("Access Denied! Incorrect Password.");
    window.location.href = "index.html"; // Kicks them back to the home page
}
// ----------------------------
const API_URL = 'http://localhost:3000/api';

// Fetch and display menu items
async function loadAdminMenu() {
    const res = await fetch(`${API_URL}/menu`);
    const items = await res.json();
    const list = document.getElementById('adminMenuList');
    list.innerHTML = items.map(item => `
        <div class="item-row">
            <div><strong>${item.name}</strong> - ₹${item.price} (${item.category})</div>
            <button class="btn" style="background: #e74c3c; padding: 0.5rem 1rem;" onclick="deleteItem(${item.id})">Delete</button>
        </div>
    `).join('');
}

// Fetch and display orders
async function loadOrders() {
    const res = await fetch(`${API_URL}/orders`);
    const orders = await res.json();
    const list = document.getElementById('orderList');
    list.innerHTML = orders.map(order => `
        <div class="item-row" style="flex-direction: column;">
            <strong>Order #${order.id} - ${order.student_name} (${order.student_id})</strong>
            <p>Total: ₹${order.total_amount} | Method: ${order.payment_method}</p>
            <p style="font-size: 0.8rem; color: #666;">Status: ${order.order_status}</p>
        </div>
    `).join('');
}

// Add an item
document.getElementById('addItemForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const newItem = {
        name: document.getElementById('name').value,
        price: document.getElementById('price').value,
        category: document.getElementById('category').value,
        description: document.getElementById('desc').value,
        img: document.getElementById('img').value
    };

    await fetch(`${API_URL}/menu`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem)
    });
    
    e.target.reset();
    loadAdminMenu();
});

// Delete an item
async function deleteItem(id) {
    if(confirm('Are you sure you want to delete this item?')) {
        await fetch(`${API_URL}/menu/${id}`, { method: 'DELETE' });
        loadAdminMenu();
    }
}

// Initialize
loadAdminMenu();
loadOrders();