// Mobile menu
const nav = document.getElementById('main-nav');
const menuBtn = document.querySelector('.menu-btn');
menuBtn.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});

// Toast message
const toast = document.querySelector('.toast');
let toastTimer;
function showToast(text) {
  toast.textContent = text;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

// Cart, kept in this browser as { productId: quantity }
const CART_KEY = 'natures-signatures-cart';
let cart = {};
try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || {}; } catch {}

function updateCartCount() {
  const total = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  document.querySelector('[data-cart-count]').textContent = total;
}
document.querySelectorAll('[data-add]').forEach((button) => {
  button.addEventListener('click', () => {
    cart[button.dataset.add] = (cart[button.dataset.add] || 0) + 1;
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {}
    updateCartCount();
    showToast(`${button.dataset.name} added to cart`);
  });
});
updateCartCount();

// Newsletter is preview only: nothing is sent or stored
document.querySelector('.newsletter form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  showToast('Preview only. Nothing was sent.');
});

// Name of the page on coming-soon.html
const pageName = document.querySelector('[data-page-name]');
const requested = new URLSearchParams(location.search).get('page');
if (pageName && requested) pageName.textContent = requested;
