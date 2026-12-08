/* Shared URL validation for navigation and security tests. */
(function (root) {
  'use strict';
  const pages = new Set(['index.html', 'projects.html', 'about.html', 'business.html', 'markets.html', 'feedback.html', 'teams.html', 'inventory.html']);
  const external = new Set([
    'https://github.com/Alcije',
    'https://github.com/Alcije?tab=repositories',
    'https://github.com/Alcije/NekoTrip',
    'https://github.com/Alcije/ESP32-projects',
    'https://github.com/Alcije/Raspberry-Pi-projects',
    'https://github.com/Alcije/Arduino-projects',
    'https://data.worldbank.org/?locations=FR-JP',
    'https://data.worldbank.org/?locations=SG',
    'https://data.worldbank.org/?locations=SG-JP'
  ]);
  function isAllowedLink(value) {
    if (typeof value !== 'string' || value.length > 300) return false;
    if (external.has(value)) return true;
    if (/^#[a-zA-Z][\w-]*$/.test(value) && !/\s/.test(value)) return true;
    const match = /^([a-z]+\.html)(?:#[a-zA-Z][\w-]*)?$/.exec(value);
    return Boolean(match && match[0] === value && pages.has(match[1]));
  }
  const api = Object.freeze({isAllowedLink});
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PortfolioSecurity = api;
})(typeof window === 'undefined' ? globalThis : window);
