import test from "node:test";
import assert from "node:assert/strict";
import { search, priceText } from "../site/search.js";
import { slim, fetchStore } from "../fetch.mjs";

const P = [
  { name: "Heart Charm Diamond Ring", type: "Rings", skus: ["SW25016"], min: 10400, max: 10400 },
  { name: "Halo Frame Diamond Ring", type: "Rings", skus: ["SW25019"], min: 11600, max: 12800 },
  { name: "Celestia Heart Diamond Pendant", type: "Pendants", skus: ["27515"], min: 12000, max: 12000 },
];
const names = (q) => search(P, q).map((p) => p.name);

test("exact name comes first", () => assert.equal(names("halo frame diamond ring")[0], "Halo Frame Diamond Ring"));
test("every word must match", () => assert.deepEqual(names("heart ring"), ["Heart Charm Diamond Ring"]));
test("small typos are forgiven", () => assert.deepEqual(names("celesta pendnt"), ["Celestia Heart Diamond Pendant"]));
test("SKU works, and a near SKU does not", () => {
  assert.deepEqual(names("sw25019"), ["Halo Frame Diamond Ring"]);
  assert.deepEqual(names("sw25018"), []);
});
test("empty and unknown queries return nothing", () => {
  assert.deepEqual(names("  "), []);
  assert.deepEqual(names("watch"), []);
});
test("price range", () => {
  assert.equal(priceText(P[0], "INR", "en-IN"), "₹10,400");
  assert.equal(priceText(P[1], "INR", "en-IN"), "₹11,600 to ₹12,800");
});

const raw = { id: 1, title: " Ring ", handle: "ring", product_type: "Rings", images: [],
  variants: [{ price: "900.00", sku: "A1-gold", available: false }, { price: "950.50", sku: "A1-white", available: true }] };
const fake = (currency, pages) => async (url) => ({ ok: true, json: async () =>
  url.endsWith("cart.js") ? { currency } : { products: pages[new URL(url).searchParams.get("page") - 1] || [] } });
const config = { store: "https://shop.example/", currency: "INR" };

test("products are slimmed down", () => {
  const p = slim(raw, "https://shop.example");
  assert.deepEqual([p.name, p.skus, p.min, p.max, p.available], ["Ring", ["A1"], 900, 950.5, true]);
});
test("reads every page", async () => {
  const d = await fetchStore(config, fake("INR", [[raw], [{ ...raw, id: 2 }]]));
  assert.equal(d.products.length, 2);
  assert.equal(d.products[0].url, "https://shop.example/products/ring");
});
test("refuses the wrong currency", () => assert.rejects(fetchStore(config, fake("USD", [[raw]])), /USD/));
test("refuses an empty store", () => assert.rejects(fetchStore(config, fake("INR", [])), /no products/));
