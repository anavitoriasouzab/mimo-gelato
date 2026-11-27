# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Single-page landing site for a fictional artisan gelato shop in Manaus (portfolio concept). Plain HTML/CSS/JS with **no build step, no package manager, no tests, no linter**. All copy, comments, identifiers and the README are in Brazilian Portuguese; keep new code and text in Portuguese to match.

GSAP 3.12.5, ScrollTrigger and Lenis 1.1.20 are vendored in `js/vendor/` and loaded as globals via `<script>` tags (order matters: lenis → gsap → ScrollTrigger → main.js → copinho.js). Don't swap them for CDN/npm imports; the page is meant to work offline (only the Google Maps iframe needs network).

## Running

Serve the folder over HTTP (VS Code Live Server on `index.html`, or e.g. `python -m http.server`). Opening via `file://` breaks the self-hosted fonts (`@font-face` in `css/style.css`), so everything falls back to Georgia/system fonts.

Deployed on GitHub Pages from the root of the `main` branch; all asset paths are relative so the site works under the `/<repo>/` subpath. Keep them relative (no leading `/`).

## Architecture

- `index.html` holds every section and all content. Sections: `#topo` (hero), `#sabores`, `#nosso-jeito`, `#monte` (builder), reviews/Instagram (no anchor), `#onde`, footer.
- `css/style.css` starts with `:root` design tokens from the Mimo Figma library. Colors are named after flavors (`--uva`, `--turquesa`, `--manteiga`, `--framboesa`, `--pistache`, each with a `-clara` variant); text is `--noite`, page background `--creme`. Breakpoints are `1024px` and `760px`. The `prefers-reduced-motion` block at the end disables all CSS animation/transitions.
- `js/main.js` handles all scroll motion: Lenis smooth scroll (exposed as `window.mimoLenis`), anchor links routed through Lenis, `[data-selo]` circular badges generated as SVG, `[data-split]` words split into `.char` spans, the hero timeline, hand/arrow entrances, and generic `[data-reveal]` fade-ups.
- `js/copinho.js` is the "Monte seu copinho" builder: reads options from `data-*` attributes on the form inputs, redraws the SVG cup, and builds the WhatsApp (`wa.me`) order link.

### Hero carousel (cross-file coupling)
Each hero flavor is spread across four elements sharing the same `data-i` (`.hero__word`, `.hero__fruits`, `.hero__cup`, `.hero__info`), plus one row in the `cores` array in `main.js` (background gradient). The script counts cups to size the pin/scroll length (`0.85 * innerHeight` per transition) and snap. When editing:
- Changing flavor 0's color also requires updating `--c1`/`--c2` on `.hero` in CSS (pre-JS background).
- Only the first `.hero__info` uses `<h1>`; others use `<h2>`.
- Only the first cup image is eager and preloaded in `<head>`; update the `<link rel="preload">` if it changes.
- `scrub` is `true` when Lenis is active on purpose; adding a scrub delay on top of Lenis made the hero feel sluggish.
- A `data-quero` value on a "Quero esse" button must equal a builder `input[name="sabor"]` `value`.

### Builder data model
- Size radios (`name="tamanho"`): `data-bolas`, `data-cob` (`0` = unlimited), `data-preco`, `data-cor`, `data-escala`.
- Flavor checkboxes (`name="sabor"`): `data-nome`, `data-cor`. Inner details per flavor live in `pedacinhos()`.
- Topping checkboxes (`name="cob"`): `data-nome`; each topping needs its own drawing branch in `desenhaCob()`.
- Selection order is tracked so downsizing removes the most recent picks and announces it.
- `NUMERO_WHATSAPP` at the top of the file is intentionally empty (placeholder).

### Reduced motion
Both scripts check `prefers-reduced-motion` (`reduz`). The hero still pins but uses fades only; Lenis, mouse parallax and entrance animations are skipped; builder scoops appear without the drop. Keep any new motion behind the same check.

## Placeholder content
Address, WhatsApp number, Instagram links (`#`), email, reviews and prices are fictional (see "Pendências" in README.md). `assets/img/respingo.webp` is unused.

## Tooling note
`.impeccable/config.json` records deliberate exceptions for the Impeccable design detector (Fraunces font, cream palette, navy elevation shadows are brand decisions, not issues).
