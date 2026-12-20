# Branding and theming

All artist-specific values come from env:

- name, title, description, public URL
- lesson booking and Studio Vault links
- theme: `eveq` (default) or `johnny-babylon` (gold on indigo, Cinzel)

Johnny Babylon example: `config/brands/johnny-babylon.json` and `config/brand.example.env`.

CSS variables `--eveq-*` are set on `<html>` from the theme. Components use those tokens, not hard-coded artist colors.
