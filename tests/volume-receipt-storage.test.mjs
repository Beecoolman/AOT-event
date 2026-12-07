import assert from "node:assert/strict";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import {
  createVolumeReceiptStorage,
  resolveReceiptStorageRoot,
} from "../src/repositories/receipt-storage.ts";

async function withTempRoot(fn) {
  const root = await mkdtemp(path.join(tmpdir(), "receipts-"));
  try {
    await fn(root);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

test("volume storage writes a receipt and reads it back", async () => {
  await withTempRoot(async (root) => {
    const storage = createVolumeReceiptStorage(root);
    const body = new Uint8Array([1, 2, 3, 4]);
    const { objectKey } = await storage.putReceipt({ claimId: "CLM-1", contentType: "image/png", body });
    assert.equal(objectKey, "receipts/CLM-1.png");

    const read = await storage.getReceipt({ objectKey });
    assert.deepEqual(read, { body, contentType: "image/png" });
    assert.deepEqual(await readdir(path.join(root, "receipts")), ["CLM-1.png"]);
  });
});

test("volume storage returns null for a missing receipt", async () => {
  await withTempRoot(async (root) => {
    const storage = createVolumeReceiptStorage(root);
    assert.equal(await storage.getReceipt({ objectKey: "receipts/NOPE.jpg" }), null);
  });
});

test("volume storage refuses object keys outside the storage root", async () => {
  await withTempRoot(async (root) => {
    const storage = createVolumeReceiptStorage(path.join(root, "inner"));
    assert.equal(await storage.getReceipt({ objectKey: "../secret.jpg" }), null);
    assert.equal(await storage.getReceipt({ objectKey: "/etc/passwd" }), null);
  });
});

test("storage root prefers RECEIPT_STORAGE_DIR, then the Railway volume mount", () => {
  assert.equal(
    resolveReceiptStorageRoot({ RECEIPT_STORAGE_DIR: "/x", RAILWAY_VOLUME_MOUNT_PATH: "/data" }),
    "/x",
  );
  assert.equal(resolveReceiptStorageRoot({ RAILWAY_VOLUME_MOUNT_PATH: "/data" }), "/data");
  assert.equal(resolveReceiptStorageRoot({}), path.resolve(".data"));
});
