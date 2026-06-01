/* College Cafeteria Online Ordering System
   Vanilla JavaScript Logic connected to Node.js Backend
*/

const API_URL = 'http://localhost:3000/api';

// Food Data will now be loaded from the database
let foodItems = [];

// Initialize Cart
let cart = JSON.parse(localStorage.getItem('cafeteriaCart')) || [];

// Update Cart Count in Nav
function updateCartCount() {
    const countElement = document.getElementById('cart-count');
    if (countElement) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        countElement.innerText = totalItems;
    }
}

// Save Cart to LocalStorage
function saveCart() {
    localStorage.setItem('cafeteriaCart', JSON.stringify(cart));
    updateCartCount();
}

// Add to Cart Function
function addToCart(id) {
    const item = foodItems.find(f => f.id === id);
    const cartItem = cart.find(c => c.id === id);

    if (cartItem) {
        cartItem.quantity += 1;
    } else {
        cart.push({ ...item, quantity: 1 });
    }

    saveCart();
    alert(`${item.name} added to cart!`);
}

// Fetch Menu from Database
async function fetchMenuData(category = 'All') {
    try {
        const response = await fetch(`${API_URL}/menu`);
        foodItems = await response.json();
        renderMenu(category);
    } catch (error) {
        console.error('Error fetching menu:', error);
        document.getElementById('menu-grid').innerHTML = '<p>Error loading menu. Is the server running?</p>';
    }
}

// Render Menu
function renderMenu(category = 'All') {
    const menuGrid = document.getElementById('menu-grid');
    if (!menuGrid) return;

    menuGrid.innerHTML = '';
    const filteredItems = category === 'All' ? foodItems : foodItems.filter(item => item.category === category);

    filteredItems.forEach(item => {
        const card = document.createElement('div');
        card.className = 'food-card';
        card.innerHTML = `
            <img src="${item.img}" alt="${item.name}" class="food-img">
            <div class="food-info">
                <h3>${item.name}</h3>
                <p class="price">₹${item.price}</p>
                <p class="desc">${item.description}</p>
                <button class="btn" onclick="addToCart(${item.id})">Add to Cart</button>
            </div>
        `;
        menuGrid.appendChild(card);
    });
}

// Render Cart
function renderCart() {
    const cartItemsList = document.getElementById('cart-items-list');
    const totalPriceElement = document.getElementById('total-price');
    if (!cartItemsList) return;

    cartItemsList.innerHTML = '';
    let total = 0;

    if (cart.length === 0) {
        cartItemsList.innerHTML = '<p style="text-align:center; padding: 2rem;">Your cart is empty.</p>';
        if (totalPriceElement) totalPriceElement.innerText = '0';
        return;
    }

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        const itemDiv = document.createElement('div');
        itemDiv.className = 'cart-item';
        itemDiv.innerHTML = `
            <img src="${item.img}" alt="${item.name}">
            <div class="cart-item-info">
                <h3>${item.name}</h3>
                <p>₹${item.price}</p>
            </div>
            <div class="cart-item-qty">
                <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                <span>${item.quantity}</span>
                <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
            </div>
            <div class="remove-btn" onclick="removeFromCart(${item.id})">Remove</div>
        `;
        cartItemsList.appendChild(itemDiv);
    });

    if (totalPriceElement) totalPriceElement.innerText = total;
}

// Update Quantity
function updateQuantity(id, change) {
    const item = cart.find(c => c.id === id);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            cart = cart.filter(c => c.id !== id);
        }
        saveCart();
        renderCart();
    }
}

// Remove from Cart
function removeFromCart(id) {
    cart = cart.filter(c => c.id !== id);
    saveCart();
    renderCart();
}

// Render Order Summary
function renderOrderSummary() {
    const summaryList = document.getElementById('summary-list');
    const summaryTotal = document.getElementById('summary-total');
    if (!summaryList) return;

    summaryList.innerHTML = '';
    let total = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        const div = document.createElement('div');
        div.className = 'summary-item';
        div.innerHTML = `
            <span>${item.name} x ${item.quantity}</span>
            <span>₹${itemTotal}</span>
        `;
        summaryList.appendChild(div);
    });

    if (summaryTotal) summaryTotal.innerText = total;
}

// Handle Login
function handleLogin(e) {
    e.preventDefault();
    const studentId = document.getElementById('studentId').value;
    const password = document.getElementById('password').value;

    if (studentId && password) {
        localStorage.setItem('studentId', studentId);
        window.location.href = 'index.html';
    } else {
        alert('Please fill in all fields.');
    }
}

// Save Order to Database
async function saveOrderToDatabase() {
    const name = document.getElementById('name').value;
    const studentId = document.getElementById('studentId').value;
    const paymentMethod = document.getElementById('payment').value;
    const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const orderData = {
        student_name: name,
        student_id: studentId,
        payment_method: paymentMethod,
        total_amount: totalAmount,
        items: cart
    };

    try {
        const response = await fetch(`${API_URL}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData)
        });
        return response.ok;
    } catch (error) {
        console.error("Error saving order:", error);
        return false;
    }
}

// Handle Checkout
async function handleCheckout(e) {
    e.preventDefault();
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    const name = document.getElementById('name').value;
    const studentId = document.getElementById('studentId').value;
    const paymentMethod = document.getElementById('payment').value;

    if (name && studentId) {
        if (paymentMethod === 'upi') {
            const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            document.getElementById('qr-amount').innerText = totalAmount;
            document.getElementById('qrModal').style.display = 'flex';
        } else {
            // Cash payment: save immediately
            const success = await saveOrderToDatabase();
            if (success) {
                processSuccessfulOrder();
            } else {
                alert("Failed to place order. Check server connection.");
            }
        }
    } else {
        alert('Please fill in all fields.');
    }
}

// Handle Payment Confirmation from QR Modal
async function confirmPayment() {
    document.getElementById('qrModal').style.display = 'none';
    const success = await saveOrderToDatabase();
    if (success) {
        processSuccessfulOrder();
    } else {
        alert("Payment verified, but failed to save order to database.");
    }
}

// Close QR Modal
function closeQrModal() {
    document.getElementById('qrModal').style.display = 'none';
}

// Helper to handle clearing cart and showing modal
function processSuccessfulOrder() {
    const modal = document.getElementById('orderModal');
    if (modal) {
        modal.style.display = 'flex';
        cart = [];
        saveCart();
        renderOrderSummary(); 
    }
}

// Close Modal and Redirect
function closeModal() {
    window.location.href = 'index.html';
}

// Logout
function logout() {
    localStorage.removeItem('studentId');
    window.location.href = 'login.html';
}

// Attach functions to window for HTML onclick handlers
window.addToCart = addToCart;
window.updateQuantity = updateQuantity;
window.removeFromCart = removeFromCart;
window.closeModal = closeModal;
window.logout = logout;
window.confirmPayment = confirmPayment; 
window.closeQrModal = closeQrModal;     

// Page Load Initialization
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();

    // Menu Page Init
    if (document.getElementById('menu-grid')) {
        fetchMenuData(); // Call the API instead of rendering static data immediately
        
        // Category filters
        const catBtns = document.querySelectorAll('.cat-btn');
        catBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                catBtns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                renderMenu(e.target.innerText);
            });
        });
    }

    // Cart Page Init
    if (document.getElementById('cart-items-list')) {
        // Need to ensure foodItems is populated if they go straight to cart page
        // so that adding/updating items references the DB data if needed.
        if (foodItems.length === 0) {
            fetch(`${API_URL}/menu`)
                .then(res => res.json())
                .then(data => {
                    foodItems = data;
                    renderCart();
                });
        } else {
            renderCart();
        }
    }

    // Order Page Init
    if (document.getElementById('summary-list')) {
        renderOrderSummary();
    }

    // Login Form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // Checkout Form
    const checkoutForm = document.getElementById('checkoutForm');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', handleCheckout);
    }
});