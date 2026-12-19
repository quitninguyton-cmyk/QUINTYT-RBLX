
/* ==========================================
   QUINTYT RBLX - OFFICIAL WEBSITE
   Complete Website Script
========================================== */

const CONFIG = {
  channelURL: "https://www.youtube.com/@quintYTRBLX",
  channelID: "UCoKqvGYuiLL1bdKP6_2qTfg",
  videosToShow: 9
};

// ==========================================
// ANNOUNCEMENTS
// ==========================================

const announcements = [
  {
    tag: "WELCOME",
    title: "Welcome to QUINTVERSE!",
    message: "Welcome to my official website! Stay tuned for videos, projects, merch and more.",
    date: "Website Launch"
  }
];

// ==========================================
// MERCH PRODUCTS
// ==========================================

const products = [
  // Add products here when your merch is ready.
  // Example:
  // {
  //   id: 1,
  //   name: "QUINTYT Hoodie",
  //   price: 29.99,
  //   image: "hoodie.jpg",
  //   description: "Official QUINTYT hoodie"
  // }
];

// ==========================================
// MOBILE NAVIGATION
// ==========================================

function toggleMenu() {
  const nav = document.getElementById("navigation");

  if (nav) {
    nav.classList.toggle("active");
  }
}

document.querySelectorAll("#navigation a").forEach(link => {
  link.addEventListener("click", () => {
    document.getElementById("navigation")?.classList.remove("active");
  });
});

// ==========================================
// YOUTUBE UPLOADS
// ==========================================

let allVideos = [];

async function loadVideos() {
  const container = document.getElementById("video-list");

  if (!container) return;

  const feedURL =
    `https://www.youtube.com/feeds/videos.xml?channel_id=${CONFIG.channelID}`;

  const apiURL =
    "https://api.rss2json.com/v1/api.json?rss_url=" +
    encodeURIComponent(feedURL);

  try {
    const response = await fetch(apiURL);

    if (!response.ok) {
      throw new Error("Could not connect to YouTube feed");
    }

    const data = await response.json();

    if (data.status !== "ok" || !Array.isArray(data.items)) {
      throw new Error("Invalid YouTube feed");
    }

    allVideos = data.items.map(video => ({
      title: video.title,
      link: video.link,
      date: video.pubDate,
      thumbnail: video.thumbnail
    }));

    renderVideos(allVideos);
    addVideoSearch();

  } catch (error) {
    console.error("YouTube loading error:", error);

    container.innerHTML = `
      <p class="empty-message">
        Videos couldn't load right now.
        <br><br>
        <a class="text-link"
          href="${CONFIG.channelURL}/videos"
          target="_blank"
          rel="noopener">
          WATCH ON YOUTUBE ↗
        </a>
      </p>
    `;

    addVideoSearch();
  }
}

// ==========================================
// VIDEO DISPLAY
// ==========================================

function renderVideos(videos) {
  const container = document.getElementById("video-list");

  if (!container) return;

  if (!videos.length) {
    container.innerHTML =
      '<p class="empty-message">No videos found.</p>';
    return;
  }

  container.innerHTML = videos
    .slice(0, CONFIG.videosToShow)
    .map(video => `
      <a class="video-card"
        href="${escapeHTML(video.link)}"
        target="_blank"
        rel="noopener noreferrer">

        <img
          src="${escapeHTML(video.thumbnail || "")}"
          alt="${escapeHTML(video.title)}"
          loading="lazy">

        <div class="video-info">
          <h3>${escapeHTML(video.title)}</h3>
          <p>${formatDate(video.date)} · ▶ Watch video</p>
        </div>
      </a>
    `)
    .join("");
}

// ==========================================
// VIDEO SEARCH
// ==========================================

function addVideoSearch() {
  const container = document.getElementById("video-list");

  if (!container || document.getElementById("video-search")) {
    return;
  }

  const search = document.createElement("input");

  search.id = "video-search";
  search.type = "search";
  search.placeholder = "🔎 Search my videos...";
  search.setAttribute("aria-label", "Search videos");

  search.style.cssText = `
    width:100%;
    padding:15px 18px;
    margin-bottom:25px;
    border:1px solid rgba(150,110,255,.3);
    border-radius:10px;
    background:#111126;
    color:white;
    font-size:14px;
    outline:none;
  `;

  container.parentElement.insertBefore(search, container);

  search.addEventListener("input", () => {
    const query = search.value.toLowerCase().trim();

    const filtered = allVideos.filter(video =>
      video.title.toLowerCase().includes(query)
    );

    renderVideos(filtered);
  });
}

// ==========================================
// ANNOUNCEMENTS
// ==========================================

function renderAnnouncements() {
  const container = document.getElementById("updates-list");

  if (!container) return;

  const saved = loadLocalData("quintyt_updates");
  const updates = saved || announcements;

  if (!updates.length) {
    container.innerHTML =
      '<p class="empty-message">No announcements yet.</p>';
    return;
  }

  container.innerHTML = updates.map(update => `
    <article class="update-card">
      <span class="update-tag">
        ${escapeHTML(update.tag)}
      </span>

      <h3>${escapeHTML(update.title)}</h3>

      <p>${escapeHTML(update.message)}</p>

      <p style="margin-top:12px;font-size:11px">
        ${escapeHTML(update.date || "")}
      </p>
    </article>
  `).join("");
}

function addAnnouncement(tag, title, message) {
  const current =
    loadLocalData("quintyt_updates") || announcements;

  current.unshift({
    tag,
    title,
    message,
    date: new Date().toLocaleDateString()
  });

  saveLocalData("quintyt_updates", current);
  renderAnnouncements();
}

// ==========================================
// MERCH STORE
// ==========================================

let cart = loadLocalData("quintyt_cart") || [];

function renderProducts() {
  const container = document.getElementById("product-list");

  if (!container) return;

  if (!products.length) {
    container.innerHTML = `
      <article class="product-card coming-soon">
        <div class="product-art">👕</div>
        <span class="update-tag">COMING SOON</span>
        <h3>QUINTYT Official Merch</h3>
        <p>Our merchandise store is being prepared!</p>
      </article>
    `;
    return;
  }

  container.innerHTML = products.map(product => `
    <article class="product-card">

      <img
        src="${escapeHTML(product.image)}"
        alt="${escapeHTML(product.name)}"
        style="width:100%;height:200px;object-fit:cover;border-radius:10px">

      <h3>${escapeHTML(product.name)}</h3>

      <p>${escapeHTML(product.description || "")}</p>

      <h3>$${Number(product.price).toFixed(2)}</h3>

      <button class="btn primary"
        onclick="addToCart(${Number(product.id)})">
        ADD TO CART
      </button>

    </article>
  `).join("");
}

// ==========================================
// SHOPPING CART
// ==========================================

function addToCart(productID) {
  const product = products.find(p => p.id === productID);

  if (!product) return;

  const existing = cart.find(item => item.id === productID);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({
      id: product.id,
      quantity: 1
    });
  }

  saveLocalData("quintyt_cart", cart);
  renderCart();

  alert(product.name + " added to your cart!");
}

function removeFromCart(productID) {
  cart = cart.filter(item => item.id !== productID);

  saveLocalData("quintyt_cart", cart);
  renderCart();
}

function changeQuantity(productID, amount) {
  const item = cart.find(item => item.id === productID);

  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    removeFromCart(productID);
    return;
  }

  saveLocalData("quintyt_cart", cart);
  renderCart();
}

function getCartTotal() {
  return cart.reduce((total, item) => {
    const product = products.find(p => p.id === item.id);

    return total +
      (product ? product.price * item.quantity : 0);
  }, 0);
}

function renderCart() {
  const count = cart.reduce(
    (total, item) => total + item.quantity, 0
  );

  const button = document.getElementById("cart-button");

  if (button) {
    button.textContent = `🛒 Cart (${count})`;
  }

  const container = document.getElementById("cart-items");

  if (!container) return;

  const validItems = cart.filter(item =>
    products.some(p => p.id === item.id)
  );

  if (!validItems.length) {
    container.innerHTML = "<p>Your cart is empty!</p>";
  } else {
    container.innerHTML = validItems.map(item => {
      const product = products.find(p => p.id === item.id);

      return `
        <div class="cart-item">
          <h3>${escapeHTML(product.name)}</h3>

          <p>
            $${(product.price * item.quantity).toFixed(2)}
          </p>

          <button onclick="changeQuantity(${item.id}, -1)">−</button>

          <span>${item.quantity}</span>

          <button onclick="changeQuantity(${item.id}, 1)">+</button>

          <button onclick="removeFromCart(${item.id})">
            Remove
          </button>
        </div>
      `;
    }).join("");
  }

  const total = document.getElementById("cart-total");

  if (total) {
    total.textContent = "$" + getCartTotal().toFixed(2);
  }
}

// ==========================================
// CART INTERFACE
// ==========================================

function createCartInterface() {
  if (document.getElementById("cart-interface")) return;

  const cartButton = document.createElement("button");

  cartButton.id = "cart-button";
  cartButton.className = "btn secondary";

  cartButton.style.cssText = `
    position:fixed;
    bottom:20px;
    right:20px;
    z-index:2000;
  `;

  cartButton.onclick = toggleCart;

  document.body.appendChild(cartButton);

  const panel = document.createElement("div");

  panel.id = "cart-interface";

  panel.style.cssText = `
    display:none;
    position:fixed;
    z-index:1999;
    right:15px;
    bottom:80px;
    width:min(350px,calc(100% - 30px));
    max-height:70vh;
    overflow-y:auto;
    padding:22px;
    background:#111126;
    color:white;
    border:1px solid #8156ff;
    border-radius:15px;
    box-shadow:0 10px 50px rgba(0,0,0,.5);
  `;

  panel.innerHTML = `
    <h2 style="margin-bottom:15px">Your Cart 🛒</h2>

    <div id="cart-items"></div>

    <div style="margin-top:20px">
      <strong>Total:</strong>
      <strong id="cart-total">$0.00</strong>
    </div>

    <p style="font-size:11px;color:#aaa;margin-top:12px">
      Checkout will be available once an external
      store and payment provider are connected.
    </p>

    <button class="btn secondary"
      style="margin-top:15px"
      onclick="toggleCart()">CLOSE</button>
  `;

  document.body.appendChild(panel);

  renderCart();
}

function toggleCart() {
  const panel = document.getElementById("cart-interface");

  if (!panel) return;

  panel.style.display =
    panel.style.display === "block" ? "none" : "block";
}

// ==========================================
// BROWSER STORAGE
// ==========================================

function saveLocalData(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error("Storage error:", error);
  }
}

function loadLocalData(key) {
  try {
    const data = localStorage.getItem(key);

    return data ? JSON.parse(data) : null;
  } catch (error) {
    return null;
  }
}

// ==========================================
// HELPERS
// ==========================================

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function formatDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

// ==========================================
// START WEBSITE
// ==========================================

function initializeWebsite() {
  const year = document.getElementById("year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  renderAnnouncements();
  renderProducts();
  createCartInterface();
  loadVideos();
}

document.addEventListener(
  "DOMContentLoaded",
  initializeWebsite
);

