/* Boot the dashboard after all tab modules have registered. */
(function () {
  'use strict';
  if (window.D4App && typeof window.D4App.start === 'function') window.D4App.start();
})();
