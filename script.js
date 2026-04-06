const products = [
  {
    id: 1,
    name: "Minimal Sneakers",
    category: "Shoes",
    price: 89,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 2,
    name: "Classic Leather Bag",
    category: "Bags",
    price: 129,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 3,
    name: "Smart Watch Pro",
    category: "Tech",
    price: 199,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 4,
    name: "Oversized Hoodie",
    category: "Fashion",
    price: 59,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 5,
    name: "Desk Lamp Studio",
    category: "Home",
    price: 74,
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 6,
    name: "Wireless Headphones",
    category: "Tech",
    price: 149,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
  },
];

const categories = ["All", "Fashion", "Shoes", "Bags", "Tech", "Home"];
const CART_STORAGE_KEY = "nova_cart";
let cart = [];
let selectedCategory = "All";

function saveCart() {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function loadCart() {
  try {
    const storedCart = localStorage.getItem(CART_STORAGE_KEY);
    if (!storedCart) return;
    const parsedCart = JSON.parse(storedCart);
    if (Array.isArray(parsedCart)) {
      cart = parsedCart.filter((item) => item && item.id && item.qty > 0);
    }
  } catch (error) {
    cart = [];
  }
}

function getCartQty(productId) {
  const cartItem = cart.find((item) => item.id === productId);
  return cartItem ? cartItem.qty : 0;
}

function initStorePage() {
  const categoryButtons = document.getElementById("category-buttons");
  const productList = document.getElementById("product-list");
  const searchInput = document.getElementById("search-input");
  const cartBtn = document.getElementById("cart-btn");
  const closeCart = document.getElementById("close-cart");
  const cartPanel = document.getElementById("cart-panel");
  const cartItems = document.getElementById("cart-items");
  const cartCount = document.getElementById("cart-count");
  const cartTotal = document.getElementById("cart-total");
  const checkoutBtn = document.getElementById("checkout-btn");

  if (!categoryButtons || !productList || !searchInput || !cartBtn || !closeCart || !cartPanel || !cartItems || !cartCount || !cartTotal || !checkoutBtn) {
    return;
  }

  function renderCategories() {
  categoryButtons.innerHTML = "";

  categories.forEach((category) => {
    const button = document.createElement("button");
    button.className = `category-btn ${selectedCategory === category ? "active" : ""}`;
    button.textContent = category;

    button.addEventListener("click", () => {
      selectedCategory = category;
      renderCategories();
      renderProducts();
    });

    categoryButtons.appendChild(button);
  });
  }

  function getFilteredProducts() {
    const keyword = searchInput.value.toLowerCase().trim();

    return products.filter((product) => {
      const matchesCategory = selectedCategory === "All" || product.category === selectedCategory;
      const matchesSearch = product.name.toLowerCase().includes(keyword);
      return matchesCategory && matchesSearch;
    });
  }

  function renderProducts() {
    const filteredProducts = getFilteredProducts();
    productList.innerHTML = "";

    filteredProducts.forEach((product) => {
      const productCard = document.createElement("div");
      productCard.className = "product-card";

      const qtyInCart = getCartQty(product.id);
      const cartAction =
        qtyInCart > 0
          ? `
          <div class="product-qty-controls">
            <button class="product-qty-btn" data-id="${product.id}" data-change="-1">-</button>
            <span class="product-qty-count">${qtyInCart}</span>
            <button class="product-qty-btn" data-id="${product.id}" data-change="1">+</button>
          </div>
        `
          : `<button class="add-btn" data-id="${product.id}">Add to Cart</button>`;

      productCard.innerHTML = `
      <img src="${product.image}" alt="${product.name}">
      <div class="product-info">
        <div class="product-top">
          <div>
            <p class="product-category">${product.category}</p>
            <h3 class="product-name">${product.name}</h3>
          </div>
          <p class="product-price">$${product.price}</p>
        </div>
        <p class="product-rating">⭐ ${product.rating}</p>
        ${cartAction}
      </div>
    `;

      productList.appendChild(productCard);
    });

    document.querySelectorAll(".add-btn").forEach((button) => {
      button.addEventListener("click", () => {
        const productId = Number(button.dataset.id);
        addToCart(productId);
      });
    });

    document.querySelectorAll(".product-qty-btn").forEach((button) => {
      button.addEventListener("click", () => {
        const productId = Number(button.dataset.id);
        const amount = Number(button.dataset.change);
        changeQty(productId, amount);
      });
    });
  }

  function addToCart(productId) {
    const foundProduct = products.find((product) => product.id === productId);
    const existingItem = cart.find((item) => item.id === productId);

    if (existingItem) {
      existingItem.qty += 1;
    } else {
      cart.push({ ...foundProduct, qty: 1 });
    }

    updateCartUI();
  }

  function changeQty(productId, amount) {
    cart = cart
      .map((item) => {
        if (item.id === productId) {
          return { ...item, qty: item.qty + amount };
        }
        return item;
      })
      .filter((item) => item.qty > 0);

    updateCartUI();
  }

  function updateCartUI() {
    cartItems.innerHTML = "";

    if (cart.length === 0) {
      cartItems.innerHTML = `<div class="empty-cart">Your cart is empty.</div>`;
    } else {
      cart.forEach((item) => {
        const cartItem = document.createElement("div");
        cartItem.className = "cart-item";

        cartItem.innerHTML = `
        <img src="${item.image}" alt="${item.name}">
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <p>$${item.price}</p>
          <div class="qty-controls">
            <button class="qty-btn" data-id="${item.id}" data-change="-1">-</button>
            <span>${item.qty}</span>
            <button class="qty-btn" data-id="${item.id}" data-change="1">+</button>
          </div>
        </div>
      `;

        cartItems.appendChild(cartItem);
      });
    }

    document.querySelectorAll(".qty-btn").forEach((button) => {
      button.addEventListener("click", () => {
        const productId = Number(button.dataset.id);
        const amount = Number(button.dataset.change);
        changeQty(productId, amount);
      });
    });

    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = cart.reduce((sum, item) => sum + item.qty * item.price, 0);

    cartCount.textContent = totalItems;
    cartTotal.textContent = totalPrice.toFixed(2);
    saveCart();
    renderProducts();
  }

  searchInput.addEventListener("input", renderProducts);
  cartBtn.addEventListener("click", () => cartPanel.classList.remove("hidden"));
  closeCart.addEventListener("click", () => cartPanel.classList.add("hidden"));
  checkoutBtn.addEventListener("click", () => {
    if (cart.length === 0) return;
    window.location.href = "checkout.html";
  });

  renderCategories();
  renderProducts();
  updateCartUI();
}

function initCheckoutPage() {
  const checkoutItems = document.getElementById("checkout-items");
  const checkoutTotal = document.getElementById("checkout-total");
  const checkoutForm = document.getElementById("checkout-form");
  const orderMessage = document.getElementById("order-message");

  if (!checkoutItems || !checkoutTotal || !checkoutForm || !orderMessage) {
    return;
  }

  function renderSummary() {
    checkoutItems.innerHTML = "";

    if (cart.length === 0) {
      checkoutItems.innerHTML = '<div class="empty-checkout">Your cart is empty. Go back and add products first.</div>';
      checkoutTotal.textContent = "0.00";
      return;
    }

    cart.forEach((item) => {
      const row = document.createElement("div");
      row.className = "checkout-item";
      row.innerHTML = `
      <div>
        <p class="checkout-item-name">${item.name}</p>
        <p class="checkout-item-meta">Qty: ${item.qty} x $${item.price}</p>
      </div>
      <strong>$${(item.qty * item.price).toFixed(2)}</strong>
    `;
      checkoutItems.appendChild(row);
    });

    const total = cart.reduce((sum, item) => sum + item.qty * item.price, 0);
    checkoutTotal.textContent = total.toFixed(2);
  }

  checkoutForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (cart.length === 0) {
      orderMessage.textContent = "Your cart is empty.";
      return;
    }

    localStorage.removeItem(CART_STORAGE_KEY);
    cart = [];
    renderSummary();
    checkoutForm.reset();
    orderMessage.textContent = "Order placed successfully. Thank you for shopping with NOVA Store!";
  });

  renderSummary();
}

loadCart();
initStorePage();
initCheckoutPage();
