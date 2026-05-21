const OWNER_PASSWORD = "owner123";
const STORAGE_KEY = "yashas-jewels-items";
const PHONE_KEY = "yashas-jewels-phone";

const ownerToggle = document.querySelector("#ownerToggle");
const ownerPanel = document.querySelector("#ownerPanel");
const loginForm = document.querySelector("#loginForm");
const itemForm = document.querySelector("#itemForm");
const logoutButton = document.querySelector("#logoutButton");
const passwordInput = document.querySelector("#passwordInput");
const photoInput = document.querySelector("#photoInput");
const previewImage = document.querySelector("#previewImage");
const nameInput = document.querySelector("#nameInput");
const priceInput = document.querySelector("#priceInput");
const phoneInput = document.querySelector("#phoneInput");
const productGrid = document.querySelector("#productGrid");
const productTemplate = document.querySelector("#productTemplate");
const itemCount = document.querySelector("#itemCount");

let selectedPhoto = "";
let ownerLoggedIn = false;

function makeId() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

const starterItems = [
  {
    id: makeId(),
    name: "Temple Gold Necklace",
    price: 12499,
    phone: "919876543210",
    image:
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 640'%3E%3Crect width='640' height='640' fill='%23fff4e8'/%3E%3Ccircle cx='320' cy='252' r='148' fill='none' stroke='%23bf8a28' stroke-width='34'/%3E%3Ccircle cx='320' cy='408' r='62' fill='%239d2f45'/%3E%3Ccircle cx='236' cy='368' r='34' fill='%23c79a42'/%3E%3Ccircle cx='404' cy='368' r='34' fill='%23c79a42'/%3E%3Cpath d='M210 462h220' stroke='%23731f31' stroke-width='28' stroke-linecap='round'/%3E%3C/svg%3E"
  },
  {
    id: makeId(),
    name: "Ruby Ring",
    price: 3499,
    phone: "919876543210",
    image:
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 640'%3E%3Crect width='640' height='640' fill='%23f5fff8'/%3E%3Ccircle cx='320' cy='376' r='142' fill='none' stroke='%23c79a42' stroke-width='42'/%3E%3Cpath d='M320 116l116 92-44 140H248l-44-140z' fill='%239d2f45'/%3E%3Cpath d='M251 210h138M278 116l-30 232M362 116l30 232' stroke='%23fff' stroke-width='12' opacity='.42'/%3E%3C/svg%3E"
  }
];

function readItems() {
  const savedItems = localStorage.getItem(STORAGE_KEY);

  if (!savedItems) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(starterItems));
    localStorage.setItem(PHONE_KEY, starterItems[0].phone);
    return starterItems;
  }

  try {
    return JSON.parse(savedItems);
  } catch {
    return [];
  }
}

function saveItems(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function formatPrice(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(Number(value));
}

function buildWhatsAppUrl(item) {
  const message = `Hello, I want to order ${item.name} for ${formatPrice(item.price)}.`;
  return `https://wa.me/${item.phone}?text=${encodeURIComponent(message)}`;
}

function renderProducts() {
  const items = readItems();
  productGrid.innerHTML = "";
  itemCount.textContent = `${items.length} ${items.length === 1 ? "item" : "items"}`;

  if (items.length === 0) {
    const emptyState = document.createElement("p");
    emptyState.className = "empty-state";
    emptyState.textContent = "No jewels added yet. Owner can login and add the first item.";
    productGrid.append(emptyState);
    return;
  }

  items.forEach((item) => {
    const card = productTemplate.content.firstElementChild.cloneNode(true);
    const image = card.querySelector(".product-image");
    const title = card.querySelector("h3");
    const price = card.querySelector(".price");
    const link = card.querySelector(".whatsapp-link");
    const deleteButton = card.querySelector(".delete-button");

    image.src = item.image;
    image.alt = item.name;
    title.textContent = item.name;
    price.textContent = formatPrice(item.price);
    link.href = buildWhatsAppUrl(item);

    if (ownerLoggedIn) {
      deleteButton.classList.remove("is-hidden");
      deleteButton.addEventListener("click", () => deleteItem(item.id));
    }

    productGrid.append(card);
  });
}

function deleteItem(id) {
  const remainingItems = readItems().filter((item) => item.id !== id);
  saveItems(remainingItems);
  renderProducts();
}

function setOwnerState(isLoggedIn) {
  ownerLoggedIn = isLoggedIn;
  loginForm.classList.toggle("is-hidden", isLoggedIn);
  itemForm.classList.toggle("is-hidden", !isLoggedIn);
  logoutButton.classList.toggle("is-hidden", !isLoggedIn);
  ownerToggle.textContent = isLoggedIn ? "Owner Panel" : "Owner Login";
  renderProducts();
}

function resetItemForm() {
  selectedPhoto = "";
  itemForm.reset();
  phoneInput.value = localStorage.getItem(PHONE_KEY) || "";
  previewImage.removeAttribute("src");
  previewImage.classList.add("is-hidden");
}

ownerToggle.addEventListener("click", () => {
  ownerPanel.classList.toggle("is-hidden");
  ownerPanel.scrollIntoView({ behavior: "smooth", block: "start" });
});

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (passwordInput.value.trim() !== OWNER_PASSWORD) {
    passwordInput.setCustomValidity("Wrong password");
    passwordInput.reportValidity();
    return;
  }

  passwordInput.setCustomValidity("");
  passwordInput.value = "";
  setOwnerState(true);
  resetItemForm();
});

logoutButton.addEventListener("click", () => {
  setOwnerState(false);
  resetItemForm();
});

photoInput.addEventListener("change", () => {
  const file = photoInput.files?.[0];

  if (!file) {
    selectedPhoto = "";
    previewImage.classList.add("is-hidden");
    return;
  }

  const reader = new FileReader();
  reader.addEventListener("load", () => {
    selectedPhoto = reader.result;
    previewImage.src = selectedPhoto;
    previewImage.classList.remove("is-hidden");
  });
  reader.readAsDataURL(file);
});

itemForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!selectedPhoto) {
    photoInput.setCustomValidity("Please add a photo");
    photoInput.reportValidity();
    return;
  }

  photoInput.setCustomValidity("");

  const phone = phoneInput.value.replace(/[^\d]/g, "");
  const newItem = {
    id: makeId(),
    name: nameInput.value.trim(),
    price: Number(priceInput.value),
    phone,
    image: selectedPhoto
  };
  const items = [newItem, ...readItems()];

  localStorage.setItem(PHONE_KEY, phone);
  saveItems(items);
  resetItemForm();
  renderProducts();
  document.querySelector("#shop").scrollIntoView({ behavior: "smooth", block: "start" });
});

phoneInput.value = localStorage.getItem(PHONE_KEY) || "919876543210";
renderProducts();
