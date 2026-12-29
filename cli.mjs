#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { search, priceText } from "./site/search.js";

const query = process.argv.slice(2).join(" ");
if (!query) {
  console.error('Usage: node cli.mjs "product name or SKU"');
  process.exit(2);
}
const data = JSON.parse(await readFile(new URL("site/products.json", import.meta.url)));
const found = search(data.products, query, 10);
if (!found.length) {
  console.error("No product matches that name.");
  process.exit(1);
}
for (const p of found) console.log(`${p.name}\t${priceText(p, data.currency, data.locale)}\t${p.url}`);
