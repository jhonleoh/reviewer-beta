/**
 * Script to handle blocking specific elements in the Minnit Chat iframe
 * This script will be injected into the iframe when possible
 */

export const chatLinkHandlerScript = `
(function() {
  // Array of specific selectors to block
  const blockSelectors = [
    'button.contextOption.openShop',          // Visit Shop button
    'button.contextOption.contextRegister',   // Sign Up button
    'button.contextOption.contextLogin',      // Login button
    'button.contextOption.signOutBtn',        // Disconnect button
    'i.fas.fa-bars',                          // Hamburger menu icon
    '.fa-bars',                               // Alternative hamburger icon selector
    '#topBar-menu-button',                    // Menu button that contains the hamburger icon
    '.topBar-item.open-menu'                  // Alternative menu button selector
  ];

  // Function to block specific elements
  function blockSpecificElements() {
    // Create a single selector string by joining all selectors
    const combinedSelector = blockSelectors.join(', ');

    // Find all matching elements
    const elementsToBlock = document.querySelectorAll(combinedSelector);

    elementsToBlock.forEach(element => {
      // Skip if already processed
      if (element.dataset.blockProcessed) return;

      // Mark as processed
      element.dataset.blockProcessed = 'true';

      // Store original click handler
      const originalOnClick = element.onclick;

      // Replace click handler
      element.onclick = function(e) {
        // Block the default action
        e.preventDefault();
        e.stopPropagation();

        console.log('Blocked interaction with:', element.className || element.tagName);

        // Don't propagate the event
        return false;
      };

      // Also capture mousedown events to prevent drag-related actions
      element.onmousedown = function(e) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      };

      // Also handle parent links if this element is inside a link
      const parentLink = element.closest('a');
      if (parentLink && !parentLink.dataset.blockProcessed) {
        parentLink.dataset.blockProcessed = 'true';
        parentLink.onclick = function(e) {
          e.preventDefault();
          e.stopPropagation();
          return false;
        };
      }
    });

    // Special handling for the hamburger icon and menu buttons
    // They might be dynamically added or have different structures
    document.querySelectorAll('.topBar-item, .menuButton, [class*="menu-button"]').forEach(element => {
      // Skip if already processed
      if (element.dataset.menuChecked) return;

      // Mark as checked
      element.dataset.menuChecked = 'true';

      // Check if it's a menu button by looking for the hamburger icon inside
      const hasMenuIcon =
        element.querySelector('.fa-bars') ||
        element.innerHTML.includes('fa-bars') ||
        element.classList.contains('open-menu');

      if (hasMenuIcon) {
        // It's a menu button, block it
        element.dataset.blockProcessed = 'true';
        element.onclick = function(e) {
          e.preventDefault();
          e.stopPropagation();
          console.log('Blocked menu button interaction');
          return false;
        };
      }
    });
  }

  // Block specific elements immediately
  blockSpecificElements();

  // Set up a mutation observer to catch dynamically added elements
  const observer = new MutationObserver(function(mutations) {
    blockSpecificElements();
  });

  // Start observing the document for DOM changes
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  // Also re-check periodically (backup for race conditions)
  setInterval(blockSpecificElements, 1000);

  console.log('Handler initialized - specific elements will be blocked from interaction');
})();
`;

/**
 * Function to inject the handler script into an iframe
 * @param iframe The iframe element to inject the script into
 */
export const injectLinkHandlerScript = (iframe: HTMLIFrameElement): void => {
  try {
    // Try to access the iframe's contentWindow and contentDocument
    if (iframe.contentWindow && iframe.contentDocument) {
      // Create a script element
      const script = iframe.contentDocument.createElement('script');
      script.textContent = chatLinkHandlerScript;

      // Add the script to the iframe's document
      iframe.contentDocument.head.appendChild(script);
      console.log('Successfully injected handler script to block specific elements');
    }
  } catch (error) {
    console.log('Unable to inject script due to same-origin policy');

    // For cross-origin iframes, we need to use postMessage API
    // Since we can't directly modify the iframe content
    iframe.contentWindow?.postMessage({
      type: 'BLOCK_SPECIFIC_ELEMENTS_INIT'
    }, '*');
  }
};
