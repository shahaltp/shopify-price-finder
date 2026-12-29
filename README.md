# Shopify Price Finder

**[Try it live](https://shahaltp.github.io/shopify-price-finder/)**

Type a product name or SKU and see its price. Works with any Shopify store that has a public product list. No API key, no server, no dependencies.

It was built for [SWA Diamonds](https://swadiamonds.com), which is the store in `config.json`.

## Use it for your store

1. Fork this repository.
2. Edit `config.json` with your store address, name, currency and locale.
3. Open **Settings > Pages** and set **Source** to **GitHub Actions**.
4. Open **Actions**, turn workflows on, and run **Update prices and publish**.

Your price finder is then live on GitHub Pages. Prices refresh every six hours. Anyone can link straight to a search by adding `#product name` to the address.

## Use it on your computer

Needs Node.js 20 or later.

```
npm run update
node cli.mjs "heart ring"
npm start
```

## How search works

- Every word you type must match the product's name, type or SKU.
- Part of a word is enough, and small spelling mistakes are forgiven.
- SKUs are never guessed. A wrong digit gives no result.

## Limits

- Prices can be up to six hours old. Each result links to the product page, which has the final price.
- Shopify may show another currency depending on where the request comes from. If it doesn't match `config.json`, the update stops and the last published prices stay up.
- Stores with a password, or with `products.json` blocked, will not work.
- GitHub pauses scheduled runs in public repositories after 60 days without activity. Turn them back on under **Actions**.

## Contribute

Run `npm test` before you open a pull request. Bug reports and ideas are welcome in Issues.

## Licence

MIT. Product names, photos and prices belong to their stores.
