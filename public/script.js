let allProducts = [];
let cart = JSON.parse(localStorage.getItem('moonCart')) || [];
async function fetchProducts() {
    try {
        const response = await fetch('/api/books');
        allProducts = await response.json();
        renderProducts(allProducts);
        updateCartUI();
    } catch (error) {
        console.error("შეცდომა:", error);
    }
}
function renderProducts(data) {
    const grid = document.getElementById('product-grid');
    if (data.length === 0) {
        grid.innerHTML = `<div class="empty-state">🌌 მსგავსი "მანათობელი" არ მოიძებნა</div>`;
        return;
    }
    grid.innerHTML = data.map(item => `
        <div class="product-card" onclick="openModal(${item.id})">
            <img src="${item.img}" alt="${item.title}">
            <h3>${item.title}</h3>
            <p>${item.genre}</p>
            <div class="card-footer">
                <span class="price">${item.price} GEL</span>
                <button onclick="event.stopPropagation(); addToCart(${item.id})">კალათაში</button>
            </div>
        </div>
    `).join('');
}
function addToCart(productId) {
    const product = allProducts.find(p => p.id === productId);
    const existing = cart.find(item => item.id === productId);
    if (existing) { existing.quantity++; } 
    else { cart.push({ ...product, quantity: 1 }); }
    
    saveAndRefreshCart();
    openCart();
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveAndRefreshCart();
}

function saveAndRefreshCart() {
    localStorage.setItem('moonCart', JSON.stringify(cart));
    updateCartUI();
}

function updateCartUI() {
    const list = document.getElementById('cart-items-list');
    const totalEl = document.getElementById('cart-total-amount');
    const navCount = document.getElementById('cart-count-nav');
    if (navCount) navCount.innerText = cart.length;

    list.innerHTML = cart.length === 0 ? '<p>კალათა ცარიელია</p>' : 
    cart.map(item => `
        <div class="cart-item">
            <span>${item.title} (${item.quantity})</span>
            <button onclick="removeFromCart(${item.id})">❌</button>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    totalEl.innerText = total;
    navCount.innerText = cart.length;
}


function openCart() {
    document.getElementById('cart-drawer').classList.add('open');
    document.getElementById('cart-overlay').classList.add('show');
}

function closeCart() {
    document.getElementById('cart-drawer').classList.remove('open');
    document.getElementById('cart-overlay').classList.remove('show');
}

document.getElementById('cart-trigger').onclick = openCart;
document.getElementById('close-cart-btn').onclick = closeCart;
document.getElementById('cart-overlay').onclick = closeCart;

function openModal(id) {
    const product = allProducts.find(p => p.id === id);
    document.getElementById('modal-title').innerText = product.title;
    document.getElementById('modal-description').innerText = product.description;
    document.getElementById('modal-img').src = product.img;
    document.getElementById('modal-price').innerText = product.price;
    document.getElementById('product-modal').style.display = 'block';

    document.getElementById('modal-add-btn').onclick = () => {
        addToCart(product.id);
        document.getElementById('product-modal').style.display = 'none';
    };
}

document.getElementById('close-modal-btn').onclick = () => {
    document.getElementById('product-modal').style.display = 'none';
};


document.getElementById('search').addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    const filtered = allProducts.filter(p => p.title.toLowerCase().includes(term));
    renderProducts(filtered);
});

window.onload = fetchProducts;
const scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, { threshold: 0.1 });

document.querySelectorAll('.fade-in-scroll').forEach(card => {
    scrollObserver.observe(card);
});
const checkoutModal = document.getElementById('checkout-modal');
const checkoutForm = document.getElementById('checkout-form');


document.getElementById('checkout-btn').onclick = () => {
    if (cart.length === 0) {
        alert("კალათა ცარიელია!");
        return;
    }
    closeCart(); 
    checkoutModal.style.display = 'block'; 
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    document.getElementById('final-total').innerText = total;
};

checkoutForm.onsubmit = async (e) => {
    e.preventDefault();

    const orderData = {
        customer: document.getElementById('cust-name').value,
        phone: document.getElementById('cust-phone').value,
        address: document.getElementById('cust-address').value,
        items: cart,
        total: document.getElementById('final-total').innerText
    };

    try {
        const response = await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData)
        });

        if (response.ok) {
            alert("შეკვეთა მიღებულია! მალე დაგიკავშირდებით 🌌");
            cart = []; // კალათის გასუფთავება
            saveAndRefreshCart();
            checkoutModal.style.display = 'none';
        }
    } catch (err) {
        alert("სერვერთან კავშირი ვერ დამყარდა.");
    }
};

document.getElementById('close-checkout-btn').onclick = () => {
    checkoutModal.style.display = 'none';
};


const modalData = {
    contact: {
        title: "Contact Astrologer 🌌",
        content: `
            <p>Connect with the cosmic energy for a personal session.</p>
            <div style="background:#f4f7f9; padding:20px; border-radius:8px; margin:20px 0; text-align:left;">
                <p><strong>Email:</strong> stars@manatobeli.ge</p>
                <p><strong>Phone:</strong> +995 555 00 11 22</p>
                <p><strong>Instagram:</strong> @manatobeli</p>
            </div>`
    },
    moonSign: {
        title: "Calculate Moon Sign 🌕",
        content: "<p>Your moon sign represents your emotional inner world. This tool is currently being calibrated with the stars. Please check back during the next full moon!</p>"
    },
    progression: {
        title: "Natal Chart Progression 📈",
        content: "<p>See how your planetary positions have evolved over time. Full progression reports are available for our premium members.</p>"
    },
    Air: {
        title: "Air Element 🌬️",
        content: "<p>When the Moon is in Air signs (Gemini, Libra, Aquarius), it's a time for communication, ideas, and social connection. Your emotions are processed through thought and logic.</p>"
    },
    Fire: {
        title: "Fire Element 🔥",
        content: "<p>Moon in Fire signs (Aries, Leo, Sagittarius) brings passion, spontaneity, and high energy. It is a time for action and following your creative impulses.</p>"
    },
    Earth: {
        title: "Earth Element 🌱",
        content: "<p>With the Moon in Earth signs (Taurus, Virgo, Capricorn), stability and physical comfort become priorities. It's a grounded time for nurturing your practical needs.</p>"
    },
    Water: {
        title: "Water Element 🌊",
        content: "<p>Moon in Water signs (Cancer, Scorpio, Pisces) deepens intuition and emotional sensitivity. A perfect time for reflection, healing, and connecting with your inner self.</p>"
    }
};
window.openInfoModal = function(type) {
    const modal = document.getElementById('info-modal');
    const body = document.getElementById('info-modal-body');
    
    if (modal && body && modalData[type]) {
        body.innerHTML = `
            <h2>${modalData[type].title}</h2>
            <div>${modalData[type].content}</div>
            <button onclick="closeInfoModal()" class="confirm-btn">დახურვა</button>
        `;
        modal.style.display = 'block';
    }
};

window.closeInfoModal = function() {
    const modal = document.getElementById('info-modal');
    if (modal) modal.style.display = 'none';
};
const closeBtn = document.getElementById('close-info-btn');
if (closeBtn) {
    closeBtn.onclick = closeInfoModal;

}

window.onclick = function(event) {
    const infoModal = document.getElementById('info-modal');
    const checkoutModal = document.getElementById('checkout-modal');
    const productModal = document.getElementById('product-modal');

    if (event.target == infoModal) infoModal.style.display = "none";
    if (event.target == checkoutModal) checkoutModal.style.display = "none";
    if (event.target == productModal) productModal.style.display = "none";
};