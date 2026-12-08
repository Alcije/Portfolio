# Security notes

This static portfolio has no server-side application, accounts, database, external runtime scripts or API credentials. The learning tools accept local browser input; they do not intentionally transmit it or persist task/review content. The theme preference is saved in local storage. The hosting provider may independently log requests. Do not enter confidential data in public demos.

## Safeguards

- Deny-by-default Content Security Policy on all eight HTML pages. Only same-origin scripts/styles/images are permitted; outbound script connections, form submissions, embeds, workers, plugins, and inline scripts/styles are blocked. Trusted Types restrictions add protection against DOM XSS in browsers that implement them.
- SHA-384 Subresource Integrity on every script and stylesheet. These hashes detect changes to assets when the HTML is intact; they cannot protect against someone who can change both HTML and assets.
- Text rendering uses `textContent` and DOM construction rather than HTML parsing of user input. Input limits, known city/indicator/status choices, bounded numbers and date validation constrain the demos.
- Navigation is checked against an explicit list of permitted internal pages and external URLs. External links suppress referrer information and opener access. External destinations are not controlled by this site.
- CSV text cells with potentially dangerous formula prefixes, including full-width variants and leading whitespace/control characters, are prefixed with an apostrophe; embedded quotes are escaped. Spreadsheet behavior varies, especially after saving/reopening CSVs. Import untrusted columns as text and do not enable external content.
- A best-effort JavaScript framing fallback removes page content in frames. It is not equivalent to a browser-enforced anti-framing response header.

## Hosting and deployment

GitHub Pages does not apply the included `_headers` file. The HTML CSP and asset integrity checks still apply. On a host supporting `_headers`, the additional HTTP headers provide anti-framing protection (`frame-ancestors 'none'`, `X-Frame-Options: DENY`), HSTS, restrictive permissions, MIME-sniffing protection and cross-origin isolation settings. Verify actual response headers after deployment; do not assume configuration files are applied. HSTS is scoped to the current host; no preload request is made.

Enable HTTPS enforcement, account two-factor authentication, and branch protection/rulesets requiring the security workflow to pass where available. Do not put credentials in the repository. The checks workflow has read-only repository permissions, does not deploy or use secrets, and checks pushes and pull requests.

## Checks and limitations

Run `node --test tests/*.test.js` and `python3 tests/check_site.py` from the repository root. The checks cover calculations, unsafe URLs, CSV edge cases, input limits, local navigation, CSP, asset hashes, selected unsafe JavaScript patterns and basic secret patterns. They are not a comprehensive vulnerability scanner or penetration test. An optional Chromium integration test is provided (`python3 tests/browser_check.py`, requiring Playwright and Chromium). It could not be completed in the development environment because browser navigation was blocked. The live deployment, GitHub workflow execution, actual response headers, and cross-browser behavior have not been verified.

If you edit a script or stylesheet, run `python3 tests/update_integrity.py` and rerun the tests. Review changes before committing; integrity hashes are not a replacement for code review.

Report security concerns through the public GitHub profile linked from the site. Avoid publicly disclosing sensitive vulnerability details.

References: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors and https://owasp.org/www-community/attacks/CSV_Injection .
