# Alice P. — Portfolio

Static portfolio with software projects, international background and career interests. The four Global Business & Technology tools are AI-assisted educational prototypes, distinct from independently developed projects and professional experience. No company affiliation is claimed.

## Run locally

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. No npm installation, accounts, API keys, backend or external scripts are needed. GitHub Pages can serve all files from the repository root. Replace the previous site files with this archive's contents and commit; check the Pages deployment in Actions.

## Learning lab

| Tool | Method | Data and limits |
| --- | --- | --- |
| Global Market Explorer | Indicator selection, comparison, schematic geographic view, CSV export | World Bank WDI 2025 snapshot checked 8 Dec 2026; no live feed or market recommendation |
| Multilingual Customer Insights | User-supplied language tags, keyword matching, theme and sentiment audit, CSV | Fictional sample or local user input; not trained NLP, translation or validated sentiment scoring |
| Global Team Coordinator | Browser Intl/IANA time zones, meeting search with local weekday/hours, manual holiday exclusions, temporary tasks and CSV | No live holiday/calendar API; task list resets when reloaded |
| Retail & Inventory Simulator | Demand adjustment, stock balance, safety buffer and carrying cost, three-store comparison, CSV | Fictional inputs; deterministic one-period scenario, not a predictive or real-world business model |

Public source links appear on the market page. World Bank source: https://data.worldbank.org/?locations=FR-JP and https://data.worldbank.org/?locations=SG and https://data.worldbank.org/?locations=SG-JP. GDP in US$ billions uses the rounded published values. GDP per capita is not household income or purchasing power parity.

## Code and tests

`lab-core.js` contains pure calculation functions; `lab.js` binds them to the static pages. `security.js` validates navigation targets. No runtime packages are required. Run the checks with Node.js 18+ and Python 3:

```sh
node --test tests/*.test.js
python3 tests/check_site.py
```

GitHub Actions runs these checks on pushes and pull requests with read-only permissions. If you intentionally edit a script or stylesheet, refresh its integrity hashes with `python3 tests/update_integrity.py`, then repeat the checks. The optional browser integration script requires Python Playwright and Chromium (`python3 tests/browser_check.py`); see SECURITY.md for verification limits.

User inputs stay in the browser; feedback/task data is not persisted or sent to a server by the application. The theme preference is saved locally. CSV export includes formula-injection mitigations; import untrusted columns as text. The `_headers` file is host-dependent (GitHub Pages does not apply Netlify-style `_headers`). See [SECURITY.md](SECURITY.md) for deployment settings and limitations.

## License

See [LICENSE](LICENSE). Public data retain their original terms and attribution.
