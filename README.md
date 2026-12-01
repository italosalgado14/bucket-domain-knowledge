# Domain Knowledge Bucket

Plain-language explanations of industrial domains, published as a static site with [Zensical](https://zensical.org/) (the successor of MkDocs Material, from the same team). Zensical reads `mkdocs.yml` directly.

## Run locally

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
zensical serve        # open http://127.0.0.1:8000
zensical build        # writes the static site to site/
```

## Publishing

Every push to `main` runs `.github/workflows/deploy.yml`: it builds with Zensical and pushes `site/` to the `gh-pages` branch, which GitHub Pages serves.

## Structure

```
mkdocs.yml                 # site config and navigation (each top-level nav entry = one tab)
includes/abbreviations.md  # hover tooltips for acronyms, applied to every page
docs/
  index.md                 # landing page
  <domain>/                # one folder per domain (one tab)
  references/              # sources for every domain (its own tab)
```

## Adding a new domain

1. Create `docs/<new-domain>/` with the same pages as an existing domain.
2. Add it to `nav:` in `mkdocs.yml` (between the existing domains and `References`).
3. Add `docs/references/<new-domain>.md` and link it in the References nav.
4. Add a card on `docs/index.md`.
5. Run `python3 scripts/sync_page_refs.py`: it copies each page's sources (from the "Which page uses which sources" table of the references page) into a **Sources for this page** section at the end of that page. Run it again whenever a references page changes; never edit those generated sections by hand.

## Publish

Pushing to `main` runs `.github/workflows/deploy.yml`, which publishes to GitHub Pages
(enable Pages on the `gh-pages` branch in the repository settings).
