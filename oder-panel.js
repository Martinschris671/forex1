document.addEventListener("DOMContentLoaded", () => {
  // --- DOM Elements ---
  const sellPriceEl = document.getElementById("sell-price");
  const buyPriceEl = document.getElementById("buy-price");
  const spreadValueEl = document.getElementById("spread-value");
  const volumeInput = document.getElementById("volume");
  const confirmBtn = document.getElementById("confirm-btn");
  const marketTab = document.getElementById("market-tab");
  const pendingTab = document.getElementById("pending-tab");
  const openPriceGroup = document.getElementById("open-price-group");
  const openPriceInput = document.getElementById("open-price");
  const pipsDiffEl = document.getElementById("pips-diff");

  // --- Info Panel Elements ---
  const feesValueEl = document.getElementById("fees-value");
  const marginValueEl = document.getElementById("margin-value");
  const swapValueEl = document.getElementById("swap-value");
  const pipValueEl = document.getElementById("pip-value");
  const volumeUnitsEl = document.getElementById("volume-units");
  const volumeUsdEl = document.getElementById("volume-usd");
  const infoToggle = document.getElementById("info-toggle");
  const advancedInfo = document.getElementById("advanced-info");

  // --- Trading Parameters ---
  let currentBuyPrice = 1.16325;
  const pipSize = 0.0001;
  const spreadInPips = 0.8;
  const leverage = 2000;
  const contractSize = 100000; // 1 standard lot = 100,000 units of base currency

  // --- State ---
  let activeTab = "Pending";

  // --- Functions ---

  function formatPrice(price) {
    const priceStr = price.toFixed(5);
    const base = priceStr.slice(0, -2);
    const pips = priceStr.slice(-2);
    return `${base}<span class="pips">${pips}</span>`;
  }

  function updatePrices() {
    const fluctuation = (Math.random() - 0.5) * pipSize * 5;
    currentBuyPrice += fluctuation;
    const sellPrice = currentBuyPrice - spreadInPips * pipSize;

    buyPriceEl.innerHTML = formatPrice(currentBuyPrice);
    sellPriceEl.innerHTML = formatPrice(sellPrice);
    spreadValueEl.textContent = spreadInPips.toFixed(1);

    // Update sentiment bar
    const sellSentiment = 25 + Math.random() * 10;
    document.getElementById("sentiment-sell").style.width = `${sellSentiment}%`;
    document.getElementById("sentiment-buy").style.width = `${
      100 - sellSentiment
    }%`;

    updateCalculations();
  }

  function updateCalculations() {
    const volume = parseFloat(volumeInput.value) || 0;
    if (volume <= 0) return;

    // Volume
    const volumeInUnits = volume * contractSize;
    const volumeInUSD = volumeInUnits * currentBuyPrice;
    volumeUnitsEl.textContent = volumeInUnits.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    volumeUsdEl.textContent = volumeInUSD.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    // Margin
    const margin = volumeInUSD / leverage;
    marginValueEl.textContent = margin.toFixed(2);

    // Fees (example: a small commission per lot)
    const fees = volume * 8; // e.g., $8 per standard lot
    feesValueEl.textContent = fees.toFixed(2);

    // Pip Value
    const pipValue = volumeInUnits * pipSize;
    pipValueEl.textContent = pipValue.toFixed(2);

    // Swap (example: fixed rate per 0.01 lot)
    const swap = -0.08 * (volume / 0.01);
    swapValueEl.textContent = swap.toFixed(2);

    // Pips difference for pending order
    if (activeTab === "Pending") {
      const openPrice = parseFloat(openPriceInput.value);
      const diff = (openPrice - currentBuyPrice) / pipSize;
      pipsDiffEl.textContent = `${diff.toFixed(1)} pips`;
    }

    // Update confirm button
    const orderType = activeTab === "Pending" ? "Buy Limit" : "Buy";
    confirmBtn.textContent = `Confirm ${orderType} ${volume.toFixed(2)} lots`;
  }

  function switchTab(tabName) {
    activeTab = tabName;
    if (tabName === "Market") {
      marketTab.classList.add("active");
      pendingTab.classList.remove("active");
      openPriceGroup.classList.add("hidden");
    } else {
      pendingTab.classList.add("active");
      marketTab.classList.remove("active");
      openPriceGroup.classList.remove("hidden");
    }
    updateCalculations();
  }

  function adjustVolume(amount) {
    let currentVolume = parseFloat(volumeInput.value);
    currentVolume = Math.max(0.01, currentVolume + amount);
    volumeInput.value = currentVolume.toFixed(2);
    updateCalculations();
  }

  function adjustPrice(amount) {
    let currentPrice = parseFloat(openPriceInput.value);
    currentPrice += amount;
    openPriceInput.value = currentPrice.toFixed(5);
    updateCalculations();
  }

  // --- Event Listeners ---
  document
    .getElementById("volume-plus")
    .addEventListener("click", () => adjustVolume(0.01));
  document
    .getElementById("volume-minus")
    .addEventListener("click", () => adjustVolume(-0.01));
  volumeInput.addEventListener("input", updateCalculations);

  document
    .getElementById("price-plus")
    .addEventListener("click", () => adjustPrice(pipSize));
  document
    .getElementById("price-minus")
    .addEventListener("click", () => adjustPrice(-pipSize));
  openPriceInput.addEventListener("input", updateCalculations);

  marketTab.addEventListener("click", () => switchTab("Market"));
  pendingTab.addEventListener("click", () => switchTab("Pending"));

  infoToggle.addEventListener("click", () => {
    advancedInfo.classList.toggle("visible");
    if (advancedInfo.classList.contains("visible")) {
      infoToggle.innerHTML = "Less ▴";
    } else {
      infoToggle.innerHTML = "More ▾";
    }
  });

  // --- Initial Setup ---
  switchTab("Pending"); // Start with Pending tab active as in the image
  updatePrices();
  setInterval(updatePrices, 2000); // Update prices every 2 seconds
});
