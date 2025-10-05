document.addEventListener("DOMContentLoaded", () => {
  // --- Global State & Element Selectors ---
  let currentBalance = 0;
  let currentPair = "FX:EURUSD";
  let openPositions = [];
  let orderHistory = [];
  let apiErrorAlertShown = false;

  const availableBalanceEl = document.getElementById("availableBalance");
  const headerBalanceEl = document.getElementById("headerBalance");
  const headerBalanceMobileEl = document.getElementById("headerBalanceMobile");
  const orderAmountEl = document.getElementById("orderAmount");
  const estQuantityEl = document.getElementById("estQuantity");
  const buyBtn = document.getElementById("buyBtn");
  const sellBtn = document.getElementById("sellBtn");
  const marketListEl = document.getElementById("marketList");
  const marketSearchEl = document.getElementById("marketSearch");
  const openPositionsTableEl = document.getElementById("openPositionsTable");
  const orderHistoryTableEl = document.getElementById("orderHistoryTable");
  const positionsCountEl = document.getElementById("positionsCount");
  const headerInstrumentTabsEl = document.getElementById(
    "headerInstrumentTabs"
  );
  const tabsContainer = document.querySelector(".instrument-tabs-container");

  // --- Data with flag codes ---
  let forexPairs = [
    { symbol: "FX:EURUSD", name: "EUR/USD", base: "eu", quote: "us" },
    { symbol: "FX:GBPUSD", name: "GBP/USD", base: "gb", quote: "us" },
    { symbol: "FX:USDJPY", name: "USD/JPY", base: "us", quote: "jp" },
    { symbol: "FX:AUDUSD", name: "AUD/USD", base: "au", quote: "us" },
    { symbol: "FX:USDCAD", name: "USD/CAD", base: "us", quote: "ca" },
    { symbol: "FX:USDCHF", name: "USD/CHF", base: "us", quote: "ch" },
    { symbol: "FX:EURJPY", name: "EUR/JPY", base: "eu", quote: "jp" },
    { symbol: "FX:GBPJPY", name: "GBP/JPY", base: "gb", quote: "jp" },
  ];

  let currentPrice = 0;

  // --- Core Functions (Unchanged functions omitted for brevity) ---
  function initTradingViewWidget(symbol) {
    /* ... unchanged ... */
  }
  function loadUserData() {
    /* ... unchanged ... */
  }
  function saveData() {
    /* ... unchanged ... */
  }
  async function fetchCurrentPrice(pair) {
    /* ... unchanged ... */
  }
  function updateEstQuantity() {
    /* ... unchanged ... */
  }
  function executeTrade(type) {
    /* ... unchanged ... */
  }
  function closePosition(positionId) {
    /* ... unchanged ... */
  }
  function deleteHistoryRecord(recordId) {
    /* ... unchanged ... */
  }
  function renderOpenPositions() {
    /* ... unchanged ... */
  }
  function renderOrderHistory() {
    /* ... unchanged ... */
  }
  function initTradingViewWidget(symbol) {
    new TradingView.widget({
      autosize: true,
      symbol: symbol,
      interval: "60",
      timezone: "Etc/UTC",
      theme: "dark",
      style: "1",
      locale: "en",
      toolbar_bg: "#1F2433",
      enable_publishing: false,
      allow_symbol_change: true,
      container_id: "tradingview_chart_container",
    });
  }
  function loadUserData() {
    try {
      currentBalance = parseFloat(
        localStorage.getItem("forexUserBalance") || "0"
      );
      openPositions = JSON.parse(
        localStorage.getItem("forexOpenPositions") || "[]"
      );
      orderHistory = JSON.parse(
        localStorage.getItem("forexOrderHistory") || "[]"
      );
    } catch (error) {
      console.error("Error loading data:", error);
      currentBalance = 0;
      openPositions = [];
      orderHistory = [];
    }
    updateBalanceDisplay();
    renderOpenPositions();
    renderOrderHistory();
  }
  function saveData() {
    localStorage.setItem("forexUserBalance", currentBalance.toFixed(8));
    localStorage.setItem("forexOpenPositions", JSON.stringify(openPositions));
    localStorage.setItem("forexOrderHistory", JSON.stringify(orderHistory));
  }
  async function fetchCurrentPrice(pair) {
    const rawSymbol = pair.split(":")[1];
    const from = rawSymbol.substring(0, 3);
    const to = rawSymbol.substring(3, 6);
    if (from === to) {
      currentPrice = 1.0;
      updateEstQuantity();
      return;
    }
    try {
      const response = await fetch(
        `https://api.frankfurter.app/latest?from=${from}&to=${to}`
      );
      if (!response.ok) throw new Error(`API Error: ${response.statusText}`);
      const data = await response.json();
      currentPrice = data?.rates?.[to] ? parseFloat(data.rates[to]) : 0;
    } catch (error) {
      console.error(`Could not fetch price for ${pair}:`, error);
      if (!apiErrorAlertShown) {
        alert("Failed to fetch live market prices.");
        apiErrorAlertShown = true;
      }
      currentPrice = 0;
    }
    updateEstQuantity();
  }
  function updateEstQuantity() {
    const amount = parseFloat(orderAmountEl.value);
    if (!isNaN(amount) && amount > 0 && currentPrice > 0) {
      estQuantityEl.textContent = (amount / currentPrice).toFixed(5);
    } else {
      estQuantityEl.textContent = "0.00000";
    }
  }
  function executeTrade(type) {
    const amountUSD = parseFloat(orderAmountEl.value);
    if (isNaN(amountUSD) || amountUSD <= 0)
      return alert("Please enter a valid amount.");
    if (amountUSD > currentBalance) return alert("Insufficient balance.");
    if (currentPrice <= 0)
      return alert("Cannot execute trade. Market price is unavailable.");
    buyBtn.disabled = true;
    sellBtn.disabled = true;
    setTimeout(() => {
      currentBalance -= amountUSD;
      const position = {
        id: Date.now(),
        pair: currentPair.split(":")[1],
        type: type,
        amountUSD: amountUSD,
        openPrice: currentPrice,
        openDate: new Date().toISOString(),
      };
      openPositions.push(position);
      saveData();
      loadUserData();
      orderAmountEl.value = "";
      updateEstQuantity();
      buyBtn.disabled = false;
      sellBtn.disabled = false;
    }, 750);
  }
  function closePosition(positionId) {
    const positionIndex = openPositions.findIndex((p) => p.id === positionId);
    if (positionIndex === -1) return;
    if (currentPrice <= 0)
      return alert("Cannot close position. Market price is unavailable.");
    document
      .querySelectorAll(".close-btn")
      .forEach((btn) => (btn.disabled = true));
    setTimeout(() => {
      const position = openPositions[positionIndex];
      currentBalance += position.amountUSD;
      let pl = 0;
      if (position.openPrice > 0) {
        pl =
          ((currentPrice - position.openPrice) / position.openPrice) *
          position.amountUSD *
          (position.type === "BUY" ? 1 : -1);
      }
      currentBalance += pl;
      const historyRecord = {
        ...position,
        closePrice: currentPrice,
        pl: pl,
        closeDate: new Date().toISOString(),
      };
      orderHistory.unshift(historyRecord);
      openPositions.splice(positionIndex, 1);
      saveData();
      loadUserData();
    }, 500);
  }
  function deleteHistoryRecord(recordId) {
    orderHistory = orderHistory.filter((rec) => rec.id !== recordId);
    saveData();
    renderOrderHistory();
  }
  function renderOpenPositions() {
    openPositionsTableEl.innerHTML = "";
    positionsCountEl.textContent = openPositions.length;
    if (openPositions.length === 0) {
      openPositionsTableEl.innerHTML =
        '<tr><td colspan="7" style="text-align:center;">No open positions</td></tr>';
      return;
    }
    openPositions.forEach((pos) => {
      const currentPriceDisplay =
        typeof currentPrice === "number" && currentPrice > 0
          ? currentPrice.toFixed(5)
          : "--.--";
      let pl = 0;
      if (
        typeof currentPrice === "number" &&
        currentPrice > 0 &&
        pos.openPrice > 0
      ) {
        pl =
          ((currentPrice - pos.openPrice) / pos.openPrice) *
          pos.amountUSD *
          (pos.type === "BUY" ? 1 : -1);
      }
      const plDisplay =
        typeof currentPrice === "number" && currentPrice > 0
          ? `$${pl.toFixed(2)}`
          : "--.--";
      const row = document.createElement("tr");
      row.innerHTML = `<td>${pos.pair}</td><td style="color:${
        pos.type === "BUY" ? "var(--positive)" : "var(--negative)"
      };">${pos.type}</td><td>$${pos.amountUSD.toFixed(
        2
      )}</td><td>${pos.openPrice.toFixed(
        5
      )}</td><td>${currentPriceDisplay}</td><td style="color:${
        pl >= 0 ? "var(--positive)" : "var(--negative)"
      };">${plDisplay}</td><td><button class="close-btn">Close</button></td>`;
      row
        .querySelector(".close-btn")
        .addEventListener("click", () => closePosition(pos.id));
      openPositionsTableEl.appendChild(row);
    });
  }
  function renderOrderHistory() {
    orderHistoryTableEl.innerHTML = "";
    if (orderHistory.length === 0) {
      orderHistoryTableEl.innerHTML =
        '<tr><td colspan="8" style="text-align:center;">No order history</td></tr>';
      return;
    }
    orderHistory.forEach((rec) => {
      const amountUSD =
        typeof rec.amountUSD === "number" ? rec.amountUSD.toFixed(2) : "--.--";
      const openPrice =
        typeof rec.openPrice === "number" ? rec.openPrice.toFixed(5) : "--.--";
      const closePrice =
        typeof rec.closePrice === "number"
          ? rec.closePrice.toFixed(5)
          : "--.--";
      const pl = typeof rec.pl === "number" ? rec.pl.toFixed(2) : "--.--";
      const plColor =
        typeof rec.pl === "number" && rec.pl >= 0
          ? "var(--positive)"
          : "var(--negative)";
      const row = document.createElement("tr");
      row.innerHTML = `<td>${rec.pair}</td><td style="color:${
        rec.type === "BUY" ? "var(--positive)" : "var(--negative)"
      };">${
        rec.type
      }</td><td>$${amountUSD}</td><td>${openPrice}</td><td>${closePrice}</td><td style="color:${plColor};">$${pl}</td><td>${new Date(
        rec.closeDate
      ).toLocaleString()}</td><td><button class="delete-btn"><i class="fas fa-trash"></i></button></td>`;
      row
        .querySelector(".delete-btn")
        .addEventListener("click", () => deleteHistoryRecord(rec.id));
      orderHistoryTableEl.appendChild(row);
    });
  }

  function updateBalanceDisplay() {
    const formattedBalance = `${currentBalance.toFixed(2)} USD`;
    if (availableBalanceEl)
      availableBalanceEl.textContent = `$${currentBalance.toFixed(2)}`;
    if (headerBalanceEl) headerBalanceEl.textContent = formattedBalance;
    if (headerBalanceMobileEl)
      headerBalanceMobileEl.textContent = formattedBalance;
  }

  // --- NEW: Renders both header and sidebar lists ---
  function renderAllLists(filter = "") {
    renderHeaderTabs();
    populateMarketList(filter);
    // Use a timeout to allow the DOM to update before checking overflow
    setTimeout(checkTabOverflow, 0);
  }

  function changeActivePair(newPairSymbol) {
    currentPair = newPairSymbol;
    initTradingViewWidget(currentPair);
    fetchCurrentPrice(currentPair);
    renderAllLists(marketSearchEl.value);
  }

  function renderHeaderTabs() {
    headerInstrumentTabsEl.innerHTML = "";
    forexPairs.forEach((pair) => {
      const tab = document.createElement("div");
      tab.className = "instrument-tab";
      tab.dataset.symbol = pair.symbol;
      if (pair.symbol === currentPair) {
        tab.classList.add("active");
      }
      tab.innerHTML = `
        <div class="icon-stack">
            <span class="flag-icon flag-icon-${pair.base} flag-icon-top"></span>
            <span class="flag-icon flag-icon-${pair.quote} flag-icon-bottom"></span>
        </div>
        <span class="pair-name">${pair.name}</span>
        <i class="fas fa-times close-tab-btn"></i>
      `;

      // Main click event for the tab
      tab.addEventListener("click", () => changeActivePair(pair.symbol));

      // Click event for the close button
      tab.querySelector(".close-tab-btn").addEventListener("click", (e) => {
        e.stopPropagation(); // Prevent the main tab click event
        removeHeaderTab(pair.symbol);
      });

      headerInstrumentTabsEl.appendChild(tab);
    });
  }

  // --- NEW: Function to handle removing a tab ---
  function removeHeaderTab(symbolToRemove) {
    const pairIndex = forexPairs.findIndex((p) => p.symbol === symbolToRemove);
    if (pairIndex > -1) {
      forexPairs.splice(pairIndex, 1);
    }

    // If we closed the active tab, and there are still tabs left,
    // make the first one active.
    if (currentPair === symbolToRemove && forexPairs.length > 0) {
      changeActivePair(forexPairs[0].symbol);
    } else {
      renderAllLists();
    }
  }

  function populateMarketList(filter = "") {
    marketListEl.innerHTML = "";
    const filteredPairs = forexPairs.filter((p) =>
      p.name.toLowerCase().includes(filter.toLowerCase())
    );
    filteredPairs.forEach((pair) => {
      const li = document.createElement("li");
      li.className = "market-list-item";
      li.dataset.symbol = pair.symbol;
      if (pair.symbol === currentPair) {
        li.classList.add("active");
      }
      li.innerHTML = `
                <div class="icon-stack">
                    <span class="flag-icon flag-icon-${pair.base} flag-icon-top"></span>
                    <span class="flag-icon flag-icon-${pair.quote} flag-icon-bottom"></span>
                </div>
                <span class="pair-name">${pair.name}</span>
            `;
      li.addEventListener("click", () => changeActivePair(pair.symbol));
      marketListEl.appendChild(li);
    });
  }

  // --- REVISED: New overflow check logic ---
  function checkTabOverflow() {
    const wrapper = headerInstrumentTabsEl;
    const container = tabsContainer;

    if (!container || !wrapper) return;

    // Temporarily remove class to measure natural width
    wrapper.classList.remove("tabs-squeezed");

    const totalWidth = Array.from(wrapper.children).reduce(
      (acc, child) => acc + child.offsetWidth,
      0
    );

    if (totalWidth > container.offsetWidth) {
      wrapper.classList.add("tabs-squeezed");
    } else {
      wrapper.classList.remove("tabs-squeezed");
    }
  }

  // --- Event Listeners ---
  orderAmountEl.addEventListener("input", updateEstQuantity);
  buyBtn.addEventListener("click", () => executeTrade("BUY"));
  sellBtn.addEventListener("click", () => executeTrade("SELL"));
  marketSearchEl.addEventListener("input", (e) =>
    renderAllLists(e.target.value)
  );

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelector(".tab-btn.active")?.classList.remove("active");
      document.querySelector(".tab-content.active")?.classList.remove("active");
      btn.classList.add("active");
      document.getElementById(`${btn.dataset.tab}Tab`)?.classList.add("active");
    });
  });

  window.addEventListener("resize", checkTabOverflow);

  // --- Initializations ---
  initTradingViewWidget(currentPair);
  loadUserData();
  renderAllLists();
  fetchCurrentPrice(currentPair);
  setInterval(() => {
    fetchCurrentPrice(currentPair).then(() => renderOpenPositions());
  }, 5000);
});
