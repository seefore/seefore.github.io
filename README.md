# seefore.dev

The website of [seefore](https://github.com/seefore/seefore): its first page, the live demo, the guides, the recipes and the research.

## How it is built

The site is built with Astro, and it has no look of its own. Every page stands in the product's own frame, and every colour, size and space is a name of the product's theme.

**One file, `product-version`, names the seefore the whole site is built from.** Its first word is a commit of the product; the rest of the line says in words which release that is. From that one version come:

- the frame: the product's own parts, drawn into plain HTML when the site is built;
- the recipes, each a page;
- the demo under `/demo/`, which is the product's own page on its example model;
- the reference of the command, written from the command's own help.

What is written here: the first page, the guides in `src/pages/guides/`, and the papers in `src/pages/research/`.

## Commands

You need Node.js 24 or later, and a clone of the product beside this folder, or `PRODUCT_REPO` set to where one is.

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Serves the site as it is edited |
| `npm run build` | Fetches the product at the version named, builds its demo, and builds the site into `dist/` |
| `npm run check` | Builds, runs the two guides again and holds what they quote to what the command says, follows every link of the built site, and opens every page in Chrome, wide and narrow |
| `npm run card` | Draws `public/card.png`, the card a shared link shows |

## A new version of the product

Put its commit and its name into `product-version` and run `npm run check`. It runs the two guides again on that version, and fails where a line they quote is no longer what the command says.

## A new paper

Add a Markdown file to `src/pages/research/`. Its name is the paper's address for good. Its head:

```yaml
---
layout: ../../layouts/Text.astro
title: The title of the paper
says: What it found, in one line.
date: 2027-01-31
---
```

The list of papers, the feed and the map of the site take it up by themselves.

## Publishing

A tag of a version on this repository, as `v0.1.0`, publishes the site: the Action in `.github/workflows/publish.yml` builds it, checks it and deploys it to GitHub Pages. It stores no token.

Two settings of the repository, made once:

- **Pages:** the source is "GitHub Actions".
- **Environments, `github-pages`:** tags named `v*` are allowed to deploy.
