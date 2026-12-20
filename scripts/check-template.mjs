import { readFile, readdir } from "node:fs/promises";
import assert from "node:assert/strict";
async function pages(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  return (
    await Promise.all(
      entries.map((e) =>
        e.isDirectory()
          ? pages(`${dir}/${e.name}`)
          : e.name === "page.tsx"
            ? [`${dir}/${e.name}`]
            : [],
      ),
    )
  ).flat();
}
const inventory = JSON.parse(
  await readFile("scripts/page-inventory.json", "utf8"),
);
assert.deepEqual(
  (await pages("src/app")).sort(),
  inventory,
  "Page inventory changed; explicit user approval is required",
);
const en = JSON.parse(await readFile("src/messages/en.json", "utf8"));
const zh = JSON.parse(await readFile("src/messages/zh.json", "utf8"));
function keys(value, prefix = "") {
  return Object.entries(value)
    .flatMap(([key, v]) =>
      typeof v === "object" ? keys(v, `${prefix}${key}.`) : [prefix + key],
    )
    .sort();
}
assert.deepEqual(
  keys(zh.template),
  keys(en.template),
  "Template translations differ",
);
console.log(
  `Template checks passed: ${inventory.length} pages, matching English/Chinese template keys.`,
);
