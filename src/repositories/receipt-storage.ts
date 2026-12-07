import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { ReceiptStorage } from "./types.ts";

function receiptExtension(contentType: string) {
  if (contentType === "image/png") return "png";
  if (contentType === "image/webp") return "webp";
  return "jpg";
}

function contentTypeFromKey(objectKey: string) {
  if (objectKey.endsWith(".png")) return "image/png";
  if (objectKey.endsWith(".webp")) return "image/webp";
  return "image/jpeg";
}

/**
 * Storage root, in order: RECEIPT_STORAGE_DIR, the Railway volume mount
 * (RAILWAY_VOLUME_MOUNT_PATH, set by Railway at runtime), then ./.data for local dev.
 * Object keys (`receipts/<claimId>.<ext>`) are relative to this root.
 */
export function resolveReceiptStorageRoot(env: NodeJS.ProcessEnv = process.env) {
  if (env.RECEIPT_STORAGE_DIR) return path.resolve(env.RECEIPT_STORAGE_DIR);
  if (env.RAILWAY_VOLUME_MOUNT_PATH) return path.resolve(env.RAILWAY_VOLUME_MOUNT_PATH);
  return path.resolve(".data");
}

export function createVolumeReceiptStorage(root = resolveReceiptStorageRoot()): ReceiptStorage {
  const base = path.resolve(root);

  /** Absolute path for an object key, or null when the key escapes the storage root. */
  function filePath(objectKey: string) {
    const full = path.resolve(base, objectKey);
    if (!full.startsWith(base + path.sep)) return null;
    return full;
  }

  return {
    async putReceipt({ claimId, contentType, body }) {
      const objectKey = `receipts/${claimId}.${receiptExtension(contentType)}`;
      const target = filePath(objectKey);
      if (!target) throw new Error("Invalid receipt object key.");
      await mkdir(path.dirname(target), { recursive: true });
      const temp = `${target}.${process.pid}.${Date.now()}.tmp`;
      await writeFile(temp, body);
      await rename(temp, target);
      return { objectKey };
    },
    async getReceipt({ objectKey }) {
      const target = filePath(objectKey);
      if (!target) return null;
      try {
        const bytes = await readFile(target);
        return { body: new Uint8Array(bytes), contentType: contentTypeFromKey(objectKey) };
      } catch {
        return null;
      }
    },
  };
}
