/**
 * VogueMart - Premium E-Commerce Logic
 * Handles Routing, State, Commerce, and UI Rendering
 */

class ECommerceApp {
    constructor() {
        this.products = [
            { id: 1, name: "Premium Leather Jacket", price: 199.99, oldPrice: 249.99, category: "Fashion", rating: 4.8, image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500", featured: true },
            { id: 2, name: "Wireless Noise Cancelling Headphones", price: 299.99, oldPrice: 349.99, category: "Electronics", rating: 4.9, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500", featured: true },
            { id: 3, name: "Classic Gold Watch", price: 149.99, oldPrice: 179.99, category: "Accessories", rating: 4.7, image: "https://images.unsplash.com/photo-1524592091214-8c97afad3d26?w=500", featured: true },
            { id: 4, name: "Smart Fitness Watch", price: 89.99, oldPrice: 119.99, category: "Electronics", rating: 4.5, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500", featured: true },
            { id: 5, name: "Designer Sunglasses", price: 59.99, oldPrice: 79.99, category: "Accessories", rating: 4.6, image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500", featured: false },
            { id: 6, name: "Minimalist Leather Backpack", price: 79.99, oldPrice: 99.99, category: "Fashion", rating: 4.4, image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500", featured: false },
            { id: 7, name: "Professional DSLR Camera", price: 899.99, oldPrice: 999.99, category: "Electronics", rating: 4.9, image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500", featured: false },
            { id: 8, name: "Classic Cotton Hoodie", price: 49.99, oldPrice: 59.99, category: "Fashion", rating: 4.3, image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500", featured: false },
            { id: 9, name: "Ergonomic Office Chair", price: 249.99, oldPrice: 299.99, category: "Home", rating: 4.7, image: "https://images.unsplash.com/photo-1505843490701-5be5d2b33250?w=500", featured: true },
            { id: 10, name: "Modern Ceramic Pot", price: 34.99, oldPrice: 44.99, category: "Home", rating: 4.2, image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=500", featured: false },
            { id: 11, name: "Wireless Keyboard & Mouse", price: 69.99, oldPrice: 89.99, category: "Electronics", rating: 4.6, image: "https://images.unsplash.com/photo-1587829741301-dc798b83dadc?w=500", featured: false },
            { id: 12, name: "Silk Dress Scarf", price: 24.99, oldPrice: 34.99, category: "Accessories", rating: 4.1, image: "https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?w=500", featured: false }
        ];

        this.state = this.loadState();
        this.currentView = 'home';
        this.filters = { category: 'all', price: 2000, rating: 0, sort: 'default', search: '' };
        
        this.init();
    }

    // --- INITIALIZATION ---
    init() {
        this.setupEventListeners();
        this.applyTheme();
        this.updateBadges();
        this.renderHome();
        this.startFlashSaleTimer();

        // Simulate Loader
        setTimeout(() => {
            document.getElementById('loader').style.opacity = '0';
            setTimeout(() => document.getElementById('loader').style.display = 'none', 500);
        }, 1200);
    }

    loadState() {
        const saved = localStorage.getItem('voguemart_state');
        return saved ? JSON.parse(saved) : { cart: [], wishlist: [], theme: 'light', user: null };
    }

    saveState() {
        localStorage.setItem('voguemart_state', JSON.stringify(this.state));
        this.updateBadges();
    }

    setupEventListeners() {
        // Theme Toggle
        document.getElementById('theme-toggle').addEventListener('click', () => this.toggleTheme());

        // Global Search
        document.getElementById('global-search').addEventListener('input', (e) => {
            this.filters.search = e.target.value.toLowerCase();
            if (this.currentView !== 'shop') this.navigate('shop');
            else this.renderShop();
        });

        // Shop Filters
        document.getElementById('price-range').addEventListener('input', (e) => {
            this.filters.price = e.target.value;
            document.getElementById('price-value').textContent = `$${e.target.value}`;
            this.renderShop();
        });

        document.getElementById('sort-by').addEventListener('change', (e) => {
            this.filters.sort = e.target.value;
            this.renderShop();
        });

        // Checkout Form
        document.getElementById('checkout-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.state.cart = [];
            this.saveState();
            this.openModal('success-modal');
        });

        // Back to top
        const btt = document.getElementById('back-to-top');
        window.addEventListener('scroll', () => {
            btt.classList.toggle('active', window.scrollY > 500);
        });
        btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }

    // --- NAVIGATION ---
    navigate(viewId) {
        this.currentView = viewId;
        window.scrollTo({ top: 0, behavior: 'smooth' });

        // Update UI
        document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
        document.getElementById(`${viewId}-view`).classList.add('active');

        document.querySelectorAll('.nav-links a').forEach(link => {
            link.classList.toggle('active', link.onclick && link.onclick.toString().includes(viewId));
        });

        // View-specific renders
        if (viewId === 'home') this.renderHome();
        if (viewId === 'shop') this.renderShop();
        if (viewId === 'cart') this.renderCart();
        if (viewId === 'wishlist') this.renderWishlist();
        if (viewId === 'checkout') this.renderCheckout();
    }

    // --- THEME ---
    toggleTheme() {
        this.state.theme = this.state.theme === 'light' ? 'dark' : 'light';
        this.applyTheme();
        this.saveState();
    }

    applyTheme() {
        document.body.className = this.state.theme + '-mode';
    }

    // --- COMMERCE LOGIC ---
    addToCart(productId, quantity = 1) {
        const product = this.products.find(p => p.id === productId);
        const cartItem = this.state.cart.find(item => item.id === productId);

        if (cartItem) cartItem.quantity += quantity;
        else this.state.cart.push({ ...product, quantity });

        this.saveState();
        this.showToast(`Added ${product.name} to cart!`);
    }

    removeFromCart(productId) {
        this.state.cart = this.state.cart.filter(item => item.id !== productId);
        this.saveState();
        this.renderCart();
    }

    updateCartQuantity(productId, delta) {
        const item = this.state.cart.find(i => i.id === productId);
        if (!item) return;
        item.quantity += delta;
        if (item.quantity < 1) return this.removeFromCart(productId);
        this.saveState();
        this.renderCart();
    }

    toggleWishlist(productId) {
        const index = this.state.wishlist.findIndex(id => id === productId);
        const product = this.products.find(p => p.id === productId);

        if (index > -1) {
            this.state.wishlist.splice(index, 1);
            this.showToast(`Removed from wishlist`);
        } else {
            this.state.wishlist.push(productId);
            this.showToast(`Saved to wishlist!`);
        }

        this.saveState();
        if (this.currentView === 'wishlist') this.renderWishlist();
        else {
            const btn = document.querySelector(`[data-id="${productId}"] .wish-icon`);
            if (btn) btn.classList.toggle('active');
        }
    }

    // --- RENDERING ---
    renderHome() {
        const featured = this.products.filter(p => p.featured);
        const container = document.getElementById('featured-products');
        container.innerHTML = featured.map(p => this.createProductCard(p)).join('');

        const categories = [...new Set(this.products.map(p => p.category))];
        const catGrid = document.getElementById('categories-grid');
        catGrid.innerHTML = categories.map(cat => `
            <div class="category-card" onclick="app.filterByCategory('${cat}')">
                <img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300" alt="${cat}">
                <div class="category-overlay">
                    <h3>${cat}</h3>
                </div>
            </div>
        `).join('');

        const testimonials = [
            { name: "Jessica R.", role: "Influencer", comment: "The quality of fashion items at VogueMart is unmatched. Absolutely love it!" },
            { name: "Michael T.", role: "Tech Enthusiast", comment: "Fast shipping and genuine products. My go-to for electronics." }
        ];
        document.getElementById('testimonials').innerHTML = testimonials.map(t => `
            <div class="testimonial-card">
                <p>"${t.comment}"</p>
                <strong>- ${t.name}</strong>
                <small>${t.role}</small>
            </div>
        `).join('');

        lucide.createIcons();
    }

    renderShop() {
        let filtered = this.products.filter(p => {
            const matchCat = this.filters.category === 'all' || p.category === this.filters.category;
            const matchSearch = p.name.toLowerCase().includes(this.filters.search);
            const matchPrice = p.price <= this.filters.price;
            return matchCat && matchSearch && matchPrice;
        });

        // Sorting
        if (this.filters.sort === 'price-low') filtered.sort((a, b) => a.price - b.price);
        if (this.filters.sort === 'price-high') filtered.sort((a, b) => b.price - a.price);

        const container = document.getElementById('shop-products-grid');
        container.innerHTML = filtered.map(p => this.createProductCard(p)).join('');
        document.getElementById('product-count').textContent = `Showing ${filtered.length} products`;
        
        // Render Filters Sidebar Categories
        const categories = ['all', ...new Set(this.products.map(p => p.category))];
        document.getElementById('category-filters').innerHTML = categories.map(cat => `
            <label>
                <input type="radio" name="cat" onclick="app.filterByCategory('${cat}')" ${this.filters.category === cat ? 'checked' : ''}>
                <span>${cat}</span>
            </label>
        `).join('');

        lucide.createIcons();
    }

    renderCart() {
        const layout = document.getElementById('cart-layout');
        if (this.state.cart.length === 0) {
            layout.innerHTML = `<div class="empty-state">
                <i data-lucide="shopping-cart" style="width:64px; height:64px; opacity:0.3"></i>
                <h2>Your cart is empty</h2>
                <button class="btn btn-primary" onclick="app.navigate('shop')">Browse Shop</button>
            </div>`;
            lucide.createIcons();
            return;
        }

        const subtotal = this.state.cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        const tax = subtotal * 0.1;
        const total = subtotal + tax + 15; // + Shipping

        layout.innerHTML = `
            <div class="cart-items">
                ${this.state.cart.map(item => `
                    <div class="cart-item">
                        <img src="${item.image}" alt="${item.name}">
                        <div class="item-info">
                            <h4>${item.name}</h4>
                            <p>${item.category}</p>
                        </div>
                        <div class="quantity-controls">
                            <button onclick="app.updateCartQuantity(${item.id}, -1)">-</button>
                            <span>${item.quantity}</span>
                            <button onclick="app.updateCartQuantity(${item.id}, 1)">+</button>
                        </div>
                        <div class="item-price">
                            <strong>$${(item.price * item.quantity).toFixed(2)}</strong>
                            <button class="remove-btn" onclick="app.removeFromCart(${item.id})"><i data-lucide="trash-2"></i></button>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div class="cart-summary">
                <h3>Order Summary</h3>
                <div class="summary-row"><span>Subtotal</span><span>$${subtotal.toFixed(2)}</span></div>
                <div class="summary-row"><span>Tax (10%)</span><span>$${tax.toFixed(2)}</span></div>
                <div class="summary-row"><span>Shipping</span><span>$15.00</span></div>
                <hr>
                <div class="summary-row total"><span>Total</span><span>$${total.toFixed(2)}</span></div>
                <button class="btn btn-primary btn-block" onclick="app.navigate('checkout')">Proceed to Checkout</button>
            </div>
        `;
        lucide.createIcons();
    }

    renderWishlist() {
        const grid = document.getElementById('wishlist-grid');
        const items = this.products.filter(p => this.state.wishlist.includes(p.id));
        if (items.length === 0) {
            grid.innerHTML = `<div class="empty-state"><h3>No items in wishlist</h3></div>`;
            return;
        }
        grid.innerHTML = items.map(p => this.createProductCard(p)).join('');
        lucide.createIcons();
    }

    renderCheckout() {
        const summary = document.getElementById('checkout-summary');
        const subtotal = this.state.cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        const total = subtotal * 1.1 + 15;

        summary.innerHTML = `
            <div class="checkout-items">
                ${this.state.cart.map(i => `<div class="item"><span>${i.name} x ${i.quantity}</span><span>$${(i.price * i.quantity).toFixed(2)}</span></div>`).join('')}
            </div>
            <hr>
            <div class="row"><span>Total</span><strong>$${total.toFixed(2)}</strong></div>
        `;
    }

    renderProductDetail(productId) {
        const p = this.products.find(item => item.id === productId);
        const container = document.getElementById('product-detail-container');
        container.innerHTML = `
            <div class="detail-img-gallery">
                <div class="main-detail-img"><img src="${p.image}" alt="${p.name}"></div>
            </div>
            <div class="detail-info">
                <span class="product-cat">${p.category}</span>
                <h1>${p.name}</h1>
                <div class="rating"><i data-lucide="star"></i> ${p.rating} (120 reviews)</div>
                <div class="detail-price">$${p.price.toFixed(2)} <span>$${p.oldPrice.toFixed(2)}</span></div>
                <p>Designed for excellence. This premium product offers the best in class features and durability. Perfect for modern lifestyle enthusiasts.</p>
                <ul>
                    <li>Premium Quality Materials</li>
                    <li>Eco-friendly components</li>
                    <li>Global Warranty</li>
                </ul>
                <div class="detail-actions">
                    <button class="btn btn-primary btn-lg" onclick="app.addToCart(${p.id})">Add to Cart</button>
                    <button class="btn btn-ghost btn-lg" onclick="app.toggleWishlist(${p.id})"><i data-lucide="heart"></i></button>
                </div>
            </div>
        `;
        this.navigate('product-detail');
        lucide.createIcons();
    }

    // --- HELPERS ---
    createProductCard(p) {
        const isWish = this.state.wishlist.includes(p.id);
        return `
            <div class="product-card" data-id="${p.id}">
                <div class="product-img">
                    <img src="${p.image}" alt="${p.name}">
                    <div class="product-actions">
                        <button class="action-btn" onclick="app.addToCart(${p.id})"><i data-lucide="shopping-cart"></i></button>
                        <button class="action-btn" onclick="app.toggleWishlist(${p.id})"><i data-lucide="heart" class="wish-icon ${isWish ? 'active' : ''}"></i></button>
                        <button class="action-btn" onclick="app.renderProductDetail(${p.id})"><i data-lucide="eye"></i></button>
                    </div>
                </div>
                <div class="product-info">
                    <span class="product-cat">${p.category}</span>
                    <h3 class="product-title" onclick="app.renderProductDetail(${p.id})">${p.name}</h3>
                    <div class="product-price">
                        <span class="price-new">$${p.price.toFixed(2)}</span>
                        <span class="price-old">$${p.oldPrice.toFixed(2)}</span>
                    </div>
                </div>
            </div>
        `;
    }

    filterByCategory(cat) {
        this.filters.category = cat;
        if (this.currentView !== 'shop') this.navigate('shop');
        else this.renderShop();
    }

    updateBadges() {
        document.getElementById('cart-count').textContent = this.state.cart.reduce((acc, i) => acc + i.quantity, 0);
        document.getElementById('wishlist-count').textContent = this.state.wishlist.length;
    }

    showToast(msg) {
        const toast = document.getElementById('toast');
        toast.textContent = msg;
        toast.classList.add('active');
        setTimeout(() => toast.classList.remove('active'), 3000);
    }

    openModal(id) { document.getElementById(id).classList.add('active'); }
    closeModal(id) { document.getElementById(id).classList.remove('active'); }

    toggleAuthModal() {
        const modal = document.getElementById('auth-modal');
        modal.classList.toggle('active');
    }

    switchAuthTab(tab) {
        document.querySelectorAll('.auth-tabs button').forEach(b => b.classList.toggle('active', b.innerText.toLowerCase().includes(tab)));
        document.querySelectorAll('.auth-form').forEach(f => f.classList.toggle('active', f.id.includes(tab)));
    }

    // --- CHATBOT ---
    toggleChatbot() { document.getElementById('chatbot').classList.toggle('active'); }

    handleChatbotMessage() {
        const input = document.getElementById('chatbot-input');
        const query = input.value.trim().toLowerCase();
        if (!query) return;

        this.addChatMessage(query, 'user');
        input.value = '';

        setTimeout(() => {
            let res = "I'm sorry, I don't understand. Try asking about 'orders', 'payment', or 'cart'.";
            if (query.includes('order')) res = "To order, add products to your cart and proceed to checkout.";
            else if (query.includes('cart')) res = "You can add items by clicking the shopping basket icon on any product.";
            else if (query.includes('payment')) res = "We accept all major credit cards and PayPal.";
            else if (query.includes('return')) res = "Our return policy allows items to be returned within 30 days.";
            this.addChatMessage(res, 'bot');
        }, 1000);
    }

    addChatMessage(text, sender) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${sender}`;
        msgDiv.textContent = text;
        document.getElementById('chatbot-messages').appendChild(msgDiv);
        msgDiv.parentElement.scrollTop = msgDiv.parentElement.scrollHeight;
    }

    // --- UTILS ---
    startFlashSaleTimer() {
        let count = 86400 * 2; // 2 days in seconds
        const timer = setInterval(() => {
            count--;
            if (count <= 0) clearInterval(timer);
            const d = Math.floor(count / 86400);
            const h = Math.floor((count % 86400) / 3600);
            const m = Math.floor((count % 3600) / 60);
            const s = count % 60;
            document.getElementById('days').textContent = d.toString().padStart(2, '0');
            document.getElementById('hours').textContent = h.toString().padStart(2, '0');
            document.getElementById('mins').textContent = m.toString().padStart(2, '0');
            document.getElementById('secs').textContent = s.toString().padStart(2, '0');
        }, 1000);
    }
}

// Global App Instance
const app = new ECommerceApp();
