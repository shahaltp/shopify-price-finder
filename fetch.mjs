// Downloads a store's public product list and writes site/products.json.
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

/** Keep only what the price finder needs from one Shopify product. */
export function slim(p, store) {
  const prices = p.variants.map((v) => Number(v.price));
  return {
    name: p.title.trim(),
    type: p.product_type || "",
    skus: [...new Set(p.variants.map((v) => v.sku).filter(Boolean).map((s) => s.split("-")[0]))],
    min: Math.min(...prices),
    max: Math.max(...prices),
    available: p.variants.some((v) => v.available),
    url: `${store}/products/${p.handle}`,
    image: p.images[0]?.src || "",
  };
}

export async function fetchStore(config, get = fetch) {
  const store = config.store.replace(/\/+$/, "");
  const json = async (path) => {
    const r = await get(store + path, { headers: { accept: "application/json" } });
    if (!r.ok) throw new Error(`${store}${path} answered ${r.status}`);
    return r.json();
  };
  // Shopify can show a different currency by visitor location. Never publish the wrong one.
  const { currency } = await json("/cart.js");
  if (currency !== config.currency)
    throw new Error(`The store answered in ${currency}, but config.json says ${config.currency}. Nothing was changed.`);
  const all = new Map();
  for (let page = 1; page <= 100; page++) {
    const { products } = await json(`/products.json?limit=250&page=${page}`);
    if (!products.length) break;
    for (const p of products) if (p.variants.length) all.set(p.id, slim(p, store));
  }
  if (!all.size) throw new Error("The store returned no products. Nothing was changed.");
  return { ...config, store, updated: new Date().toISOString(), products: [...all.values()] };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const config = JSON.parse(await readFile(new URL("config.json", import.meta.url)));
  const data = await fetchStore(config);
  await writeFile(new URL("site/products.json", import.meta.url), JSON.stringify(data));
  console.log(`${data.products.length} products saved.`);
}
