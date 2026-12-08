# Alice P. — Portfolio

A lightweight static portfolio by Alice P., a student developer at 42 Paris with international experience and an interest in management.

[View the portfolio](https://alcije.github.io/Portfolio/)

## Pages

- Home
- Projects
- About
- Global Business & Technology

## Global Business & Technology

Four interactive educational tools exploring the connection between technology and international business:

- **Global Market Explorer** — Compare economic indicators across France, Japan and Singapore using World Bank data.
- **Multilingual Customer Insights** — Explore customer feedback through keyword-based analysis in five languages.
- **Global Team Coordinator** — Find common meeting times across time zones and organize tasks.
- **Retail & Inventory Simulator** — Explore stock availability, demand and replenishment using fictional data.

These demonstrations were developed with AI assistance. They are separate from personal software projects and professional experience. Data sources and limitations are explained on each tool's page. No company affiliation is claimed.

The site links directly to the public GitHub profile and repositories. There is no contact form or public email address.

## Local preview

Run a small local server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

No installation of JavaScript packages, API keys or backend is required.

## Tests and security

The project includes automated checks for functionality and security. GitHub Actions runs them on pushes and pull requests.

```bash
node --test tests/*.test.js
python3 tests/check_site.py
```

If a script or stylesheet is changed, update its integrity hashes with `python3 tests/update_integrity.py` before running the checks again. See [SECURITY.md](SECURITY.md) for security measures, requirements and deployment limitations.

## License

All rights reserved — © 2026 Alice P.
This repository is public for portfolio viewing only. You may not copy, modify, or reuse this site without prior written permission and clear attribution. See [LICENSE](LICENSE).

Public data retain their original terms and attribution.
