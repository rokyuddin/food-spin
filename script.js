const canvas = document.getElementById("wheelCanvas");
const ctx = canvas.getContext("2d");
const spinButton = document.getElementById("spinButton");
const resultDiv = document.getElementById("result");
const addFoodForm = document.getElementById("addFoodForm");
const foodInput = document.getElementById("foodInput");
const customFoodList = document.getElementById("customFoodList");
const clearAllButton = document.getElementById("clearAllButton");

// Default food options
const defaultFoods = [
  { name: "Pizza", emoji: "🍕", color: "#ff6b6b" },
  { name: "Sushi", emoji: "🍣", color: "#4ecdc4" },
  { name: "Burger", emoji: "🍔", color: "#ffe66d" },
  { name: "Pasta", emoji: "🍝", color: "#a8e6cf" },
  { name: "Tacos", emoji: "🌮", color: "#ff8b94" },
  { name: "Salad", emoji: "🥗", color: "#c7ceea" },
  { name: "Ramen", emoji: "🍜", color: "#ffd93d" },
  { name: "Sandwich", emoji: "🥪", color: "#6bcf7f" },
  { name: "Curry", emoji: "🍛", color: "#ff6f61" },
  { name: "Fried Chicken", emoji: "🍗", color: "#f4a261" },
  { name: "Pho", emoji: "🍲", color: "#e76f51" },
  { name: "BBQ", emoji: "🍖", color: "#2a9d8f" },
];

// Custom foods array (loaded from localStorage)
let customFoods = JSON.parse(localStorage.getItem("customFoods")) || [];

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

// Combine default and custom foods
function getAllFoods() {
  return [...defaultFoods, ...customFoods];
}

// Set canvas size
function setCanvasSize() {
  const size = Math.min(canvas.offsetWidth, canvas.offsetHeight);
  canvas.width = size;
  canvas.height = size;
}

// Draw the wheel
function drawWheel(rotation = 0) {
  const foods = getAllFoods();
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const radius = Math.min(centerX, centerY) - 10;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate(rotation);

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

  const foods = getAllFoods();
  if (foods.length === 0) {
    resultDiv.innerHTML =
      '<span class="food-emoji">😅</span>Add some foods first!';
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
function addCustomFood(name) {
  const emoji = foodEmojis[Math.floor(Math.random() * foodEmojis.length)];
  const color = foodColors[Math.floor(Math.random() * foodColors.length)];

  const newFood = { name, emoji, color };
  customFoods.push(newFood);

  // Save to localStorage
  localStorage.setItem("customFoods", JSON.stringify(customFoods));

  // Update UI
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
                        <span class="food-name">${food.emoji} ${food.name}</span>
                        <button class="remove-button" onclick="removeCustomFood(${index})">Remove</button>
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

// Initialize
function init() {
  setCanvasSize();
  drawWheel();
  updateCustomFoodList();
}

// Event listeners
spinButton.addEventListener("click", spin);
addFoodForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const foodName = foodInput.value.trim();
  if (foodName) {
    addCustomFood(foodName);
    foodInput.value = "";
  }
});
clearAllButton.addEventListener("click", clearAllCustomFoods);
window.addEventListener("resize", () => {
  setCanvasSize();
  drawWheel(currentRotation);
});

// Make removeCustomFood globally accessible
window.removeCustomFood = removeCustomFood;

// Start the app
init();
