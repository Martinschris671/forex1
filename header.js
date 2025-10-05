// Add this to the top of your trade.js file

/**
 * Adjusts the font size of the account balance element to prevent overflow.
 * @param {HTMLElement} balanceElement - The element displaying the balance.
 * @param {number} maxFontSize - The default, largest font size in pixels.
 * @param {number} minFontSize - The smallest allowable font size in pixels.
 * @param {HTMLElement} container - The container to check for overflow.
 */
function adjustBalanceFontSize(
  balanceElement,
  maxFontSize,
  minFontSize,
  container
) {
  // Reset to max font size to recalculate
  balanceElement.style.fontSize = `${maxFontSize}px`;

  // Check for overflow
  // scrollWidth is the total width of the content, clientWidth is the visible width
  if (container.scrollWidth > container.clientWidth) {
    let currentSize = maxFontSize;
    // Reduce font size until it fits or reaches the minimum
    while (
      container.scrollWidth > container.clientWidth &&
      currentSize > minFontSize
    ) {
      currentSize--;
      balanceElement.style.fontSize = `${currentSize}px`;
    }
  }
}

// Wait for the DOM to be fully loaded
document.addEventListener("DOMContentLoaded", () => {
  const headerBalance = document.getElementById("headerBalance");
  const accountBalanceContainer = headerBalance.parentElement; // The .account-balance div

  if (headerBalance) {
    // Initial check on load
    adjustBalanceFontSize(headerBalance, 16, 10, accountBalanceContainer);

    // Optional: Re-check on window resize
    window.addEventListener("resize", () => {
      adjustBalanceFontSize(headerBalance, 16, 10, accountBalanceContainer);
    });

    // Example of how to test it:
    // setTimeout(() => {
    //   headerBalance.textContent = "1234567890.12 USD";
    //   adjustBalanceFontSize(headerBalance, 16, 10, accountBalanceContainer);
    // }, 2000);
  }

  // ... keep the rest of your existing trade.js code here
});
