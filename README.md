# Stockly — Inventory Management System

A responsive, front-end inventory dashboard built with plain HTML, CSS, and JavaScript. It is designed as a clean starting point for managing products, stock levels, and reorder alerts without requiring a framework or server.

## Features

- Dashboard with live product, stock, low-stock, and out-of-stock counts
- Category-based stock overview and seven-day movement visualization
- Product inventory table with search and category/status filters
- Add-product form with validation
- Stock alerts with one-click restock actions
- Responsive layout for desktop and mobile
- Browser storage: changes are saved in `localStorage` and remain after refreshing

## Getting started

1. Open `index.html` in a modern web browser.
2. Use **Add new product** to insert an item.
3. Browse **Inventory** to search, filter, and restock items.

No installation, build step, or external server is required.

## Project structure

```
Inventory Management System/
├── index.html   # Page structure and product form
├── styles.css   # Responsive visual design
├── app.js       # Inventory state and interactive behaviour
└── README.md    # Project documentation
```

## Customization

The initial product data lives at the top of `app.js` in `defaultProducts`. Update that array to change the sample inventory. To reset the project back to its original sample data, clear this site's browser storage (the saved key is `stockly-products`).

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript

