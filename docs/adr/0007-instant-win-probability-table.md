# 0007. Instant Win uses fixed per-SKU probability table

Instant Win draws from an Admin-configured probability table: each Instant Reward SKU has a fixed chance, plus an explicit no-win bucket, summing to 100%. On a winning draw, stock is reserved atomically; if reservation fails, the outcome is no Instant Reward (ADR-0003). Stock-weighted odds were rejected because published Campaign rules would drift as inventory changes.
