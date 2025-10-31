let allProducts = [];
let cart = [];
let isRegistered = false;

const categories = ["furniture", "electronics", "food", "clothes", "cosmetics"];
categories.forEach((cat) => {
  for (let i = 1; i <= 6; i++) {
    const weeksLeft = Math.floor(Math.random() * 4) + 1;
    const expirationDate = new Date();
    expirationDate.setDate(expirationDate.getDate() + weeksLeft * 7);

    allProducts.push({
      id: `${cat}${i}`,
      name: `${cat} ${i}`,
      price: Math.floor(Math.random() * 4000) + 500,
      image: `https://picsum.photos/300?random=${cat}${i}`,
      category: cat,
      expiration: expirationDate,
    });
  }
});

const productList = document.getElementById("productList");
const cartButton = document.getElementById("cartButton");
const cartPanel = document.getElementById("cart");
const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const closeCart = document.getElementById("closeCart");
const checkoutButton = document.getElementById("checkoutButton");
const registerModal = document.getElementById("registerModal");
const registerBtn = document.getElementById("registerBtn");
const closeRegister = document.getElementById("closeRegister");
const paymentModal = document.getElementById("paymentModal");
const confirmPayment = document.getElementById("confirmPayment");
const searchInput = document.getElementById("searchInput");
const sortFilter = document.getElementById("sortFilter");

let currentCategory = "all";

// --- Отображение товаров ---
function renderProducts(products) {
  productList.innerHTML = "";
  products.forEach((p) => {
    const div = document.createElement("div");
    div.className = "product";

    let timerHTML = "";
    if (p.category === "food") {
      const daysLeft = Math.ceil(
        (p.expiration - new Date()) / (1000 * 60 * 60 * 24)
      );
      timerHTML = `<div class="timer-label">До истечения срока: ${daysLeft} дн.</div>`;
    }

    div.innerHTML = `
      ${timerHTML}
      <img src="${p.image}" alt="${p.name}" />
      <h3>${p.name}</h3>
      <p>${p.price} ₽</p>
      <button onclick="addToCart('${p.id}','${p.name}',${p.price})">Добавить в корзину</button>
    `;
    productList.appendChild(div);
  });
}

// --- Показ About Us ---
function showAbout() {
  document.getElementById("aboutUs").style.display = "block";
  document.getElementById("productList").style.display = "none";
  document.getElementById("footer").style.display = "block"; // показать футер
}

// --- Показ по категории ---
function showCategory(cat) {
  currentCategory = cat;
  document.getElementById("aboutUs").style.display = "none";
  document.getElementById("productList").style.display = "grid";
  document.getElementById("footer").style.display = "none";
  let filtered =
    cat === "all" ? allProducts : allProducts.filter((p) => p.category === cat);
  renderProducts(filtered);
}

// --- Фильтры ---
function applyFilter() {
  let filtered =
    currentCategory === "all"
      ? [...allProducts]
      : allProducts.filter((p) => p.category === currentCategory);
  const filter = sortFilter.value;

  if (filter === "priceAsc") filtered.sort((a, b) => a.price - b.price);
  else if (filter === "priceDesc") filtered.sort((a, b) => b.price - a.price);
  else if (filter === "expiration")
    filtered = filtered
      .filter((p) => p.category === "food")
      .sort((a, b) => a.expiration - b.expiration);

  renderProducts(filtered);
}

// --- Корзина ---
function addToCart(id, name, price) {
  const existing = cart.find((item) => item.id === id);
  if (existing) existing.quantity += 1;
  else cart.push({ id, name, price, quantity: 1 });
  updateCart();
}

function updateCart() {
  cartCount.textContent = cart.reduce((sum, i) => sum + i.quantity, 0);
  cartItems.innerHTML = cart
    .map(
      (i) => `
    <li>
      ${i.name} - ${i.quantity}x - ${i.price * i.quantity} ₽
      <button onclick="increaseQty('${i.id}')">+</button>
      <button onclick="decreaseQty('${i.id}')">-</button>
    </li>
  `
    )
    .join("");
  cartTotal.textContent = cart.reduce(
    (sum, i) => sum + i.price * i.quantity,
    0
  );
}

function increaseQty(id) {
  const item = cart.find((i) => i.id === id);
  if (item) item.quantity += 1;
  updateCart();
}
function decreaseQty(id) {
  const item = cart.find((i) => i.id === id);
  if (item) {
    item.quantity -= 1;
    if (item.quantity === 0) cart = cart.filter((i) => i.id !== id);
  }
  updateCart();
}

cartButton.onclick = () => cartPanel.classList.add("open");
closeCart.onclick = () => cartPanel.classList.remove("open");

checkoutButton.onclick = () => {
  if (cart.length === 0) {
    alert("Корзина пуста!");
    return;
  }
  if (!isRegistered) registerModal.style.display = "flex";
  else showPaymentSuccess(`Оплата прошла успешно!`);
};

function showPaymentSuccess(msg) {
  document.getElementById("paymentMessage").textContent = msg;
  paymentModal.style.display = "flex";
}

confirmPayment.onclick = () => {
  paymentModal.style.display = "none";
  cart = [];
  updateCart();
  cartPanel.classList.remove("open");
};

registerBtn.onclick = () => {
  const username = document.getElementById("username").value;
  const email = document.getElementById("email").value;
  if (username && email) {
    isRegistered = true;
    registerModal.style.display = "none";
    showPaymentSuccess(`Спасибо, ${username}! Оплата прошла успешно.`);
  } else alert("Заполните все поля.");
};

closeRegister.onclick = () => (registerModal.style.display = "none");

searchInput.addEventListener("input", () => {
  const query = searchInput.value.toLowerCase();
  const filtered = allProducts.filter((p) =>
    p.name.toLowerCase().includes(query)
  );
  renderProducts(filtered);
});

// --- Инициализация ---
renderProducts(allProducts);
