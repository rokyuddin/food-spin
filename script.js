const canvas = document.getElementById("wheelCanvas");
const ctx = canvas.getContext("2d");
const spinButton = document.getElementById("spinButton");
const resultDiv = document.getElementById("result");
const addFoodForm = document.getElementById("addFoodForm");
const foodInput = document.getElementById("foodInput");
const categorySelect = document.getElementById("categorySelect");
const customFoodList = document.getElementById("customFoodList");
const clearAllButton = document.getElementById("clearAllButton");
const historyList = document.getElementById("historyList");
const filterButtons = document.querySelectorAll(".filter-button");
const boostFavoritesToggle = document.getElementById("boostFavoritesToggle");
const avoidRecentToggle = document.getElementById("avoidRecentToggle");

// Default food options with categories
const defaultFoods = [
  { name: "Pizza", emoji: "🍕", color: "#ff6b6b", category: "lunch" },
  { name: "Sushi", emoji: "🍣", color: "#4ecdc4", category: "lunch" },
  { name: "Burger", emoji: "🍔", color: "#ffe66d", category: "lunch" },
  { name: "Pasta", emoji: "🍝", color: "#a8e6cf", category: "dinner" },
  { name: "Tacos", emoji: "🌮", color: "#ff8b94", category: "lunch" },
  { name: "Salad", emoji: "🥗", color: "#c7ceea", category: "lunch" },
  { name: "Ramen", emoji: "🍜", color: "#ffd93d", category: "dinner" },
  { name: "Sandwich", emoji: "🥪", color: "#6bcf7f", category: "lunch" },
  { name: "Curry", emoji: "🍛", color: "#ff6f61", category: "dinner" },
  { name: "Fried Chicken", emoji: "🍗", color: "#f4a261", category: "lunch" },
  { name: "Pho", emoji: "🍲", color: "#e76f51", category: "dinner" },
  { name: "BBQ", emoji: "🍖", color: "#2a9d8f", category: "dinner" },
];

// Custom foods array (loaded from localStorage)
let customFoods = JSON.parse(localStorage.getItem("customFoods")) || [];
let history = JSON.parse(localStorage.getItem("foodHistory")) || [];
let currentFilter = "all";
let settings = JSON.parse(localStorage.getItem("foodSettings")) || {
  boostFavorites: false,
  avoidRecent: false,
};

// Available emojis and colors for custom foods
const foodEmojis = [
  "🍜",
  "🍛",
  "🍱",
  "🥘",
  "🍲",
  "🥟",
  "🥠",
  "🍢",
  "🍡",
  "🍧",
  "🍨",
  "🍦",
  "🥧",
  "🍰",
  "🎂",
  "🍮",
  "🍭",
  "🍬",
  "🍿",
  "🍩",
  "🍪",
  "🌮",
  "🌯",
  "🥙",
  "🥗",
  "🥪",
  "🥫",
  "🍝",
  "🍜",
  "🍲",
  "🍛",
  "🍣",
  "🍱",
  "🥟",
  "🦪",
  "🍤",
  "🍙",
  "🍚",
  "🍘",
  "🍥",
  "🥠",
  "🥮",
  "🍢",
  "🍡",
  "🍧",
  "🍨",
  "🍦",
  "🥧",
  "🍰",
  "🎂",
  "🍮",
  "🍭",
  "🍬",
  "🍿",
  "🍩",
  "🍪",
];
const foodColors = [
  "#ff6b6b",
  "#4ecdc4",
  "#ffe66d",
  "#a8e6cf",
  "#ff8b94",
  "#c7ceea",
  "#ffd93d",
  "#6bcf7f",
  "#ff6f61",
  "#f4a261",
  "#e76f51",
  "#2a9d8f",
  "#264653",
  "#2a9d8f",
  "#e9c46a",
  "#f4a261",
  "#e76f51",
  "#d62828",
  "#f77f00",
  "#fcbf49",
  "#eae2b7",
  "#003049",
  "#d62828",
  "#f77f00",
  "#fcf6bd",
  "#d0f4de",
  "#a9def9",
  "#e9c46a",
  "#f4a261",
  "#e76f51",
];

let currentRotation = 0;
let isSpinning = false;

// Get filtered foods based on current filter
function getFilteredFoods() {
  const allFoods = [...defaultFoods, ...customFoods];
  const recentLimit = 3;

  let filteredFoods;
  switch (currentFilter) {
    case "favorites":
      filteredFoods = allFoods.filter((food) => food.favorite);
      break;
    case "excluded":
      filteredFoods = allFoods.filter((food) => food.excluded);
      break;
    case "breakfast":
    case "lunch":
    case "dinner":
    case "snack":
      filteredFoods = allFoods.filter(
        (food) => food.category === currentFilter && !food.excluded
      );
      break;
    default:
      filteredFoods = allFoods.filter((food) => !food.excluded);
      break;
  }

  let adjustedFoods = filteredFoods;
  if (settings.avoidRecent && history.length > 0) {
    const recentNames = new Set(
      history.slice(0, recentLimit).map((item) => item.name)
    );
    const withoutRecent = filteredFoods.filter(
      (food) => !recentNames.has(food.name)
    );
    if (withoutRecent.length > 0) {
      adjustedFoods = withoutRecent;
    }
  }

  if (settings.boostFavorites) {
    const boostedFoods = [];
    adjustedFoods.forEach((food) => {
      boostedFoods.push(food);
      if (food.favorite) {
        boostedFoods.push({ ...food });
      }
    });
    return boostedFoods;
  }

  return adjustedFoods;
}

// Set canvas size
function setCanvasSize() {
  const size = Math.min(canvas.offsetWidth, canvas.offsetHeight);
  canvas.width = size;
  canvas.height = size;
}

// Draw the wheel
function drawWheel(rotation = 0) {
  const foods = getFilteredFoods();
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const radius = Math.min(centerX, centerY) - 10;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate(rotation);

  if (foods.length === 0) {
    ctx.fillStyle = "#999";
    ctx.font = "bold 20px Arial";
    ctx.textAlign = "center";
    ctx.fillText("No foods available", 0, 0);
    ctx.restore();
    return;
  }

  const anglePerSlice = (2 * Math.PI) / foods.length;

  foods.forEach((food, index) => {
    // Draw slice
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius, index * anglePerSlice, (index + 1) * anglePerSlice);
    ctx.closePath();
    ctx.fillStyle = food.color;
    ctx.fill();

    // Draw border
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw text
    ctx.save();
    ctx.rotate(index * anglePerSlice + anglePerSlice / 2);
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff";

    // Adjust font size based on number of items
    const emojiSize = Math.max(12, 20 - foods.length * 0.3);
    const textSize = Math.max(10, 16 - foods.length * 0.3);

    ctx.font = `bold ${emojiSize}px Arial`;
    ctx.fillText(food.emoji, radius * 0.7, 5);
    ctx.font = `bold ${textSize}px Arial`;
    ctx.fillText(food.name, radius * 0.7, 25);
    ctx.restore();
  });

  // Draw center circle
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, 2 * Math.PI);
  ctx.fillStyle = "#fff";
  ctx.fill();
  ctx.strokeStyle = "#333";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.restore();
}

// Spin the wheel
function spin() {
  if (isSpinning) return;

  isSpinning = true;
  spinButton.disabled = true;
  resultDiv.classList.remove("show");

  const foods = getFilteredFoods();
  if (foods.length === 0) {
    resultDiv.innerHTML =
      '<span class="food-emoji">😅</span>No foods available!';
    resultDiv.classList.add("show");
    isSpinning = false;
    spinButton.disabled = false;
    return;
  }

  // Random spin amount (3-5 full rotations plus random angle)
  const spinAmount =
    (Math.random() * 2 + 3) * 2 * Math.PI + Math.random() * 2 * Math.PI;
  const startRotation = currentRotation;
  const startTime = Date.now();
  const duration = 3000; // 3 seconds

  function animate() {
    const now = Date.now();
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // Easing function for smooth deceleration
    const easeOut = 1 - Math.pow(1 - progress, 3);
    currentRotation = startRotation + spinAmount * easeOut;

    drawWheel(currentRotation);

    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      // Determine winner
      const normalizedRotation = currentRotation % (2 * Math.PI);
      const adjustedRotation =
        (2 * Math.PI - normalizedRotation + Math.PI / 2) % (2 * Math.PI);
      const winnerIndex = Math.floor(
        adjustedRotation / ((2 * Math.PI) / foods.length)
      );
      const winner = foods[winnerIndex];

      // Add to history
      addToHistory(winner);

      // Show result
      setTimeout(() => {
        resultDiv.innerHTML = `<span class="food-emoji">${winner.emoji}</span>${winner.name}`;
        resultDiv.classList.add("show");
        createConfetti();
        isSpinning = false;
        spinButton.disabled = false;
      }, 300);
    }
  }

  animate();
}

// Add to history
function addToHistory(food) {
  const historyItem = {
    name: food.name,
    emoji: food.emoji,
    date: new Date().toLocaleString(),
  };

  history.unshift(historyItem);
  if (history.length > 10) {
    history = history.slice(0, 10);
  }

  localStorage.setItem("foodHistory", JSON.stringify(history));
  updateHistoryList();
}

// Update history list
function updateHistoryList() {
  if (history.length === 0) {
    historyList.innerHTML =
      '<p class="empty-state">No history yet. Spin the wheel to get started!</p>';
  } else {
    historyList.innerHTML = history
      .map(
        (item) => `
                    <div class="history-item">
                        <span>${item.emoji} ${item.name}</span>
                        <span class="history-date">${item.date}</span>
                    </div>
                `
      )
      .join("");
  }
}

// Create confetti effect
function createConfetti() {
  const colors = [
    "#ff6b6b",
    "#4ecdc4",
    "#ffe66d",
    "#a8e6cf",
    "#ff8b94",
    "#c7ceea",
  ];

  for (let i = 0; i < 50; i++) {
    setTimeout(() => {
      const confetti = document.createElement("div");
      confetti.className = "confetti";
      confetti.style.left = Math.random() * window.innerWidth + "px";
      confetti.style.top = "-10px";
      confetti.style.backgroundColor =
        colors[Math.floor(Math.random() * colors.length)];
      confetti.style.transform = `rotate(${Math.random() * 360}deg)`;
      document.body.appendChild(confetti);

      setTimeout(() => confetti.remove(), 3000);
    }, i * 30);
  }
}

// Add custom food
function addCustomFood(name, category) {
  const emoji = foodEmojis[Math.floor(Math.random() * foodEmojis.length)];
  const color = foodColors[Math.floor(Math.random() * foodColors.length)];

  const newFood = {
    name,
    emoji,
    color,
    category,
    favorite: false,
    excluded: false,
    custom: true,
  };
  customFoods.push(newFood);

  // Save to localStorage
  localStorage.setItem("customFoods", JSON.stringify(customFoods));

  // Update UI
  updateCustomFoodList();
  drawWheel(currentRotation);
}

// Toggle favorite
function toggleFavorite(index) {
  customFoods[index].favorite = !customFoods[index].favorite;
  localStorage.setItem("customFoods", JSON.stringify(customFoods));
  updateCustomFoodList();
  drawWheel(currentRotation);
}

// Toggle exclude
function toggleExclude(index) {
  customFoods[index].excluded = !customFoods[index].excluded;
  localStorage.setItem("customFoods", JSON.stringify(customFoods));
  updateCustomFoodList();
  drawWheel(currentRotation);
}

// Remove custom food
function removeCustomFood(index) {
  customFoods.splice(index, 1);
  localStorage.setItem("customFoods", JSON.stringify(customFoods));
  updateCustomFoodList();
  drawWheel(currentRotation);
}

// Update custom food list UI
function updateCustomFoodList() {
  if (customFoods.length === 0) {
    customFoodList.innerHTML =
      '<p class="empty-state">No custom foods added yet. Add your favorites above!</p>';
    clearAllButton.style.display = "none";
  } else {
    customFoodList.innerHTML = customFoods
      .map(
        (food, index) => `
                    <div class="custom-food-item">
                        <div class="food-info">
                            <span class="food-name">${food.emoji} ${
          food.name
        }</span>
                            <span class="food-category">${food.category}</span>
                        </div>
                        <div class="food-actions">
                            <button class="action-button favorite-button ${
                              food.favorite ? "active" : ""
                            }" onclick="toggleFavorite(${index})" title="Favorite">
                                ${food.favorite ? "★" : "☆"}
                            </button>
                            <button class="action-button exclude-button ${
                              food.excluded ? "active" : ""
                            }" onclick="toggleExclude(${index})" title="Exclude from wheel">
                                ${food.excluded ? "✕" : "○"}
                            </button>
                            <button class="remove-button" onclick="removeCustomFood(${index})">Remove</button>
                        </div>
                    </div>
                `
      )
      .join("");
    clearAllButton.style.display = "inline-block";
  }
}

// Clear all custom foods
function clearAllCustomFoods() {
  if (confirm("Are you sure you want to remove all custom foods?")) {
    customFoods = [];
    localStorage.removeItem("customFoods");
    updateCustomFoodList();
    drawWheel(currentRotation);
  }
}

// Set filter
function setFilter(filter) {
  currentFilter = filter;
  filterButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.filter === filter);
  });
  drawWheel(currentRotation);
}

// Initialize
function init() {
  setCanvasSize();
  drawWheel();
  updateCustomFoodList();
  updateHistoryList();
  boostFavoritesToggle.checked = settings.boostFavorites;
  avoidRecentToggle.checked = settings.avoidRecent;
}

// Event listeners
spinButton.addEventListener("click", spin);
addFoodForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const foodName = foodInput.value.trim();
  const category = categorySelect.value;
  if (foodName) {
    addCustomFood(foodName, category);
    foodInput.value = "";
  }
});
clearAllButton.addEventListener("click", clearAllCustomFoods);
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => setFilter(btn.dataset.filter));
});
boostFavoritesToggle.addEventListener("change", () => {
  settings.boostFavorites = boostFavoritesToggle.checked;
  localStorage.setItem("foodSettings", JSON.stringify(settings));
  drawWheel(currentRotation);
});
avoidRecentToggle.addEventListener("change", () => {
  settings.avoidRecent = avoidRecentToggle.checked;
  localStorage.setItem("foodSettings", JSON.stringify(settings));
  drawWheel(currentRotation);
});
window.addEventListener("resize", () => {
  setCanvasSize();
  drawWheel(currentRotation);
});

// Make functions globally accessible
window.toggleFavorite = toggleFavorite;
window.toggleExclude = toggleExclude;
window.removeCustomFood = removeCustomFood;

// Start the app
init();
