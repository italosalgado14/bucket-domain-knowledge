# Domain Knowledge Bucket

Plain-language explanations of industrial domains, published as a static site with [MkDocs Material](https://squidfunk.github.io/mkdocs-material/).

## Run locally

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
mkdocs serve          # open http://127.0.0.1:8000
```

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

## Publish

Pushing to `main` runs `.github/workflows/deploy.yml`, which publishes to GitHub Pages
(enable Pages on the `gh-pages` branch in the repository settings).
