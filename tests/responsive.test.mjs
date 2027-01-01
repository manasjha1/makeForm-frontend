import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const cssPath = new URL("../app/responsive.css", import.meta.url);

test("responsive stylesheet includes viewport safety rules", async () => {
  const css = await readFile(cssPath, "utf8");

  assert.match(css, /overflow-x:\s*clip/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
  assert.match(css, /@media \(max-width:\s*767px\)/);
  assert.match(css, /@media \(prefers-reduced-motion:\s*reduce\)/);
});
