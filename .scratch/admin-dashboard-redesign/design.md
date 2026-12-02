# Admin Ops Dashboard — Design Packet

Source: designer subagent a9d9d365-d989-4740-9331-9d122115a961  
STATUS: ready for implementation

See conversation packet for full brief. Summary locked for code:

## IA (capability-gated)

| Nav (Thai) | Route | Gate |
|---|---|---|
| ภาพรวม | `/admin` | authenticated |
| Claim | `/admin/claims` | viewOps |
| ผู้เข้าร่วม | `/admin/participants` | viewOps |
| Lucky Draw Coupon | `/admin/coupons` | viewOps |
| Instant Reward | `/admin/rewards` | viewOps; config tab = configureInstantWin |
| ส่งออกข้อมูล | `/admin/exports` | exportReports |
| Audit Log | `/admin/audit` | viewAuditLog |
| ผู้ใช้ Admin | `/admin/users` | manageAdminUsers |

## Shell
Sidebar 232–248px + top bar 48–52px; product-tool; AOT Admin wordmark; navy active nav; mist canvas; Thai-only; SWR `อัปเดตเมื่อ HH:MM`.

## Tokens
`--admin-bg` mist `#eff7ff`; surface white; ink/navy `#102552`; sky `#7fcdff`; gold rare `#bc9c6a`; danger `#8d2f21`; radius 6–8px; dense tables.

## Elevation pass (bolder)
Committed shell: **navy-weighted sidebar** + mist canvas + solid white topbar; white active-nav pill; Claim pending attention bar/cell; login white form panel. See designer packet 4b3d4624.

## UX
Claims table → full detail; dialogs for mark used/redeemed/create user; Overview metric strip + SKU table + pending shortcut; honest zeros/empty.
