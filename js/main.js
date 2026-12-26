// Mobile menu
const nav = document.getElementById('main-nav');
const menuBtn = document.querySelector('.menu-btn');
menuBtn.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});

// Small helper: el('p', { className: 'x' }, 'text', childNode)
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}
const rupees = (n) => '₹' + Number(n).toLocaleString('en-IN');
const waLink = (text) => `https://wa.me/${SITE.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;

// Show parts of the page only when the details they need are in config.js
const has = {
  whatsapp: Boolean(SITE.whatsapp),
  list: Boolean(SITE.whatsapp && SITE.orderList),
  contact: Boolean(SITE.whatsapp || SITE.phone || SITE.email),
};
document.querySelectorAll('[data-needs]').forEach((node) => { node.hidden = !has[node.dataset.needs]; });

document.querySelectorAll('[data-whatsapp-link]').forEach((node) => { node.href = waLink("Hello Nature's Signatures, I have a question."); });

// Business details in the footer
const footer = document.querySelector('[data-business-details]');
[['Address', SITE.address], ['Email', SITE.email], ['Phone', SITE.phone], ['GSTIN', SITE.gstin], ['FSSAI Lic. No.', SITE.fssai]]
  .filter(([, value]) => value)
  .forEach(([label, value]) => footer.append(el('p', {}, el('span', {}, label + ': '), value)));

// Toast message
const toast = document.querySelector('.toast');
let toastTimer;
function showToast(text) {
  toast.textContent = text;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

// The visitor's list, kept in this browser as { productId: quantity }
const LIST_KEY = 'natures-signatures-cart';
let list = {};
try {
  const saved = JSON.parse(localStorage.getItem(LIST_KEY)) || {};
  PRODUCTS.forEach(({ id }) => { if (saved[id] > 0) list[id] = Math.min(99, Math.floor(saved[id])); });
} catch {}
function setQty(id, qty) {
  if (qty > 0) list[id] = Math.min(99, qty); else delete list[id];
  try { localStorage.setItem(LIST_KEY, JSON.stringify(list)); } catch {}
  showCount();
}
function showCount() {
  const total = Object.values(list).reduce((sum, qty) => sum + qty, 0);
  document.querySelectorAll('[data-cart-count]').forEach((node) => { node.textContent = total; });
}
showCount();

// Shop page
document.querySelectorAll('[data-products]').forEach((ul) => {
  PRODUCTS.filter((p) => p.category === ul.dataset.products).forEach((p) => {
    const row = el('li', {}, el('span', { className: 'item-name' }, p.name));
    if (p.pack) row.append(el('span', { className: 'item-pack' }, p.pack));
    if (p.price) row.append(el('span', { className: 'price' }, rupees(p.price)));
    if (has.list) {
      const add = el('button', { type: 'button', className: 'btn-small' }, 'Add to List');
      add.setAttribute('aria-label', `Add ${p.name} to your list`);
      add.addEventListener('click', () => { setQty(p.id, (list[p.id] || 0) + 1); showToast(`${p.name} added to your list`); });
      row.append(add);
    }
    ul.append(row);
  });
});
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();

// Contact page
const contact = document.querySelector('[data-contact-details]');
if (contact) {
  const card = (title, body) => contact.append(el('div', { className: 'contact-card' }, el('h2', {}, title), body));
  if (SITE.whatsapp) card('WhatsApp', el('a', { className: 'btn', href: waLink("Hello Nature's Signatures, I have a question.") }, 'Message Us'));
  if (SITE.phone) card('Phone', el('a', { className: 'text-link', href: 'tel:' + SITE.phone.replace(/[^+\d]/g, '') }, SITE.phone));
  if (SITE.email) card('Email', el('a', { className: 'text-link', href: 'mailto:' + SITE.email }, SITE.email));
  card('Where we are', el('p', {}, SITE.address || 'Hyderabad, India'));
}

// List page
const listBox = document.querySelector('[data-list]');
function drawList() {
  listBox.replaceChildren();
  const items = PRODUCTS.filter((p) => list[p.id]);
  if (!items.length || !has.list) {
    listBox.append(el('p', { className: 'empty' }, 'Your list is empty.'),
      el('p', { className: 'center-link' }, el('a', { className: 'btn', href: 'shop.html' }, 'See the Range')));
    return;
  }
  const ul = el('ul', { className: 'items' });
  items.forEach((p) => {
    const button = (label, text, qty) => {
      const b = el('button', { type: 'button', className: 'qty-btn' }, text);
      b.setAttribute('aria-label', `${label} ${p.name}`);
      b.addEventListener('click', () => { setQty(p.id, qty); drawList(); listBox.querySelector(`[aria-label="${label} ${p.name}"]`)?.focus(); });
      return b;
    };
    const row = el('li', {}, el('span', { className: 'item-name' }, p.name));
    if (p.pack) row.append(el('span', { className: 'item-pack' }, p.pack));
    if (p.price) row.append(el('span', { className: 'price' }, rupees(p.price * list[p.id])));
    row.append(el('span', { className: 'qty' }, button('Fewer', '−', list[p.id] - 1), el('span', {}, String(list[p.id])), button('More', '+', list[p.id] + 1)));
    ul.append(row);
  });
  listBox.append(ul);
  const total = items.every((p) => p.price) ? items.reduce((sum, p) => sum + p.price * list[p.id], 0) : 0;
  if (total) listBox.append(el('p', { className: 'total' }, `Items total: ${rupees(total)}. Delivery is confirmed separately.`));
  const lines = items.map((p) => `- ${p.name}${p.pack ? ` (${p.pack})` : ''} x ${list[p.id]}`);
  const text = `Hello Nature's Signatures, I am interested in:\n${lines.join('\n')}${total ? `\nItems total: ${rupees(total)}` : ''}`;
  listBox.append(el('p', { className: 'center-link' }, el('a', { className: 'btn', href: waLink(text) }, 'Send on WhatsApp')));
}
if (listBox) drawList();
