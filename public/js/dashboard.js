/**
 * MsgBridge Dashboard JavaScript
 * 
 * Modular, accessible, and performant UI interactions.
 * Uses modern ES6+ patterns with proper error handling.
 * 
 * @module Dashboard
 */

'use strict';

/**
 * Toast notification manager
 */
const Toast = (() => {
  /** @type {HTMLElement|null} */
  let element = null;
  /** @type {number|null} */
  let hideTimeout = null;

  const SHOW_DURATION = 2000;

  /**
   * Initialize toast element reference
   */
  const init = () => {
    element = document.getElementById('toast');
  };

  /**
   * Show toast notification
   * @param {string} message - Message to display
   */
  const show = (message) => {
    if (!element) return;
    
    // Clear any existing timeout
    if (hideTimeout) {
      clearTimeout(hideTimeout);
    }

    element.textContent = message;
    element.setAttribute('aria-hidden', 'false');
    element.setAttribute('role', 'status');

    hideTimeout = setTimeout(() => {
      element.setAttribute('aria-hidden', 'true');
    }, SHOW_DURATION);
  };

  return { init, show };
})();

/**
 * Clipboard operations with fallback
 */
const Clipboard = (() => {
  /**
   * Copy text to clipboard
   * @param {string} text - Text to copy
   * @returns {Promise<boolean>} Success status
   */
  const copy = async (text) => {
    try {
      // Modern API
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
      
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.cssText = 'position:fixed;opacity:0;pointer-events:none;';
      document.body.appendChild(textarea);
      textarea.select();
      
      const success = document.execCommand('copy');
      document.body.removeChild(textarea);
      
      return success;
    } catch (err) {
      console.error('[Clipboard] Copy failed:', err);
      return false;
    }
  };

  return { copy };
})();

/**
 * API Key management
 */
const ApiKey = (() => {
  /**
   * Copy API key to clipboard
   * @param {HTMLInputElement} input - Input element containing API key
   */
  const copy = async (input) => {
    if (!input?.value) return;
    
    const success = await Clipboard.copy(input.value);
    
    if (success) {
      Toast.show('API key copied!');
    } else {
      Toast.show('Failed to copy');
    }
  };

  return { copy };
})();

/**
 * Code block management
 */
const CodeBlock = (() => {
  /**
   * Copy code block content
   * @param {HTMLElement} block - Code block element
   */
  const copy = async (block) => {
    if (!block) return;
    
    const text = block.textContent || '';
    const success = await Clipboard.copy(text);

    if (success) {
      Toast.show('Code copied!');
    } else {
      Toast.show('Failed to copy');
    }
  };

  return { copy };
})();

/**
 * Form utilities
 */
const Form = (() => {
  /**
   * Add confirm dialog to forms with data-confirm attribute
   */
  const initConfirmDialogs = () => {
    document.querySelectorAll('[data-confirm]').forEach((form) => {
      form.addEventListener('submit', (e) => {
        const message = form.dataset.confirm;
        if (message && !window.confirm(message)) {
          e.preventDefault();
        }
      });
    });
  };

  return { initConfirmDialogs };
})();

/**
 * Initialize all modules on DOMContentLoaded
 */
const init = () => {
  Toast.init();
  Form.initConfirmDialogs();

  // Expose functions for inline handlers (backward compatibility)
  window.MsgBridge = {
    copyApiKey: () => {
      const input = document.getElementById('apiKey');
      ApiKey.copy(input);
    },
    copyCode: () => {
      const block = document.querySelector('.code__block');
      CodeBlock.copy(block);
    }
  };
};

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
