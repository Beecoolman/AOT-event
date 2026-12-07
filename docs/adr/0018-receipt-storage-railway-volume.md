# 0018. Receipt images on a Railway volume

## Status

Accepted (supersedes the S3 part of 0002)

## Decision

Store Receipt image bytes as files on the Railway volume attached to the app service, not in S3. `ReceiptStorage` keeps its interface; `createVolumeReceiptStorage` writes `receipts/<claimId>.<ext>` under the storage root (`RECEIPT_STORAGE_DIR`, else `RAILWAY_VOLUME_MOUNT_PATH`, else `./.data`). `Claim.receiptObjectKey` keeps the same key format. Images are served only through the authenticated Admin receipt route; the volume has no public URL.

## Consequences

- The app service runs a single replica (Railway does not allow replicas with a volume) and has a short downtime on each redeploy.
- No backup schedule is enabled (decided 2026-12-07): losing the volume loses every Receipt image; Claims stay in Postgres but their images return 404.
- Volume size is fixed by plan and can only grow (receipts are capped at 1 MB each).
- The volume is not mounted during build or pre-deploy; only the running app touches it.
- No AWS credentials or SDK are needed.
