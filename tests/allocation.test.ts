import { test } from "node:test";
import assert from "node:assert/strict";
import { allocateFrames } from "../src/lib/allocation";
test("fragmentation blocks contiguous allocation but paging uses separate frames", () => {
  assert.equal(allocateFrames(5, "contiguous"), null);
  assert.deepEqual(allocateFrames(5, "paging"), [0, 1, 2, 4, 5]);
  assert.deepEqual(allocateFrames(3, "contiguous"), [0, 1, 2]);
  assert.equal(allocateFrames(0, "paging"), null);
  assert.equal(allocateFrames(5, "paging", [0, 1, 2, 3], 4), null);
});
