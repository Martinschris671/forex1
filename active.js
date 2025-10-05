// Wait for the entire page to load before running the script
document.addEventListener("DOMContentLoaded", () => {
  // Get a reference to the main container
  const tabsContainer = document.querySelector(".instrument-tabs-container");

  /**
   * Handles clicks within the tabs container to switch the active tab.
   * The add and remove functionalities have been removed.
   * @param {Event} event - The click event object.
   */
  const handleTabClick = (event) => {
    // Find the closest ancestor that is an instrument tab
    const clickedTab = event.target.closest(".instrument-tab");

    // If a tab was clicked (and not something else inside the container), select it.
    if (clickedTab) {
      setActiveTab(clickedTab);
    }
  };

  /**
   * Sets the clicked tab as active and deactivates all others.
   * @param {HTMLElement} tabToActivate - The tab element to make active.
   */
  const setActiveTab = (tabToActivate) => {
    // Find the currently active tab
    const currentActiveTab = tabsContainer.querySelector(
      ".instrument-tab.active"
    );

    // If there's an active tab and it's not the one we want to activate,
    // remove its 'active' class.
    if (currentActiveTab && currentActiveTab !== tabToActivate) {
      currentActiveTab.classList.remove("active");
    }

    // Add the 'active' class to the clicked tab.
    tabToActivate.classList.add("active");

    console.log(
      `Asset switched to: ${
        tabToActivate.querySelector(".pair-name").textContent
      }`
    );
  };

  // Attach the single event listener to the container for tab switching
  tabsContainer.addEventListener("click", handleTabClick);
});
