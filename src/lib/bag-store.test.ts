import assert from "node:assert/strict";
import test from "node:test";
import {
  MAX_BAG_QUANTITY,
  makeBagItemKey,
  mergeBagSelections,
  normalizeBagItems,
  type BagItem,
} from "@/lib/bag-selection";

const line: BagItem = {
  key: "",
  productSlug: "fine-poplin-shirt",
  quantity: 2,
  size: "M",
  color: "Ivory",
  fit: "regular",
};

test("normalizes variants and merges duplicate bag entries", () => {
  const items = normalizeBagItems([
    line,
    { ...line, key: "duplicate", quantity: 3 },
  ]);
  assert.equal(items.length, 1);
  assert.equal(items[0].key, makeBagItemKey(line));
  assert.equal(items[0].quantity, 5);
});

test("clamps quantities and removes invalid items", () => {
  const items = normalizeBagItems([
    { ...line, quantity: 99 },
    { ...line, key: "invalid", quantity: -4, size: "" },
  ]);
  assert.equal(items.length, 1);
  assert.equal(items[0].quantity, MAX_BAG_QUANTITY);
});

test("synchronization preserves selections and prevents duplicates", () => {
  const remote = [{ ...line, key: "remote", quantity: 1 }];
  const local = [{ ...line, key: "local", quantity: 3 }];
  const merged = mergeBagSelections(local, remote);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].quantity, 4);

  const wishlist = [...new Set(["fine-poplin-shirt", "fine-poplin-shirt"])]
  assert.deepEqual(wishlist, ["fine-poplin-shirt"]);
});
