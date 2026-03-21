/**
 * 表 nz_admin_group_access — 由 scripts/generate-fly-sql-mock.mjs 从 fly.sql 自动生成
 * 请勿手改；重新生成: node scripts/generate-fly-sql-mock.mjs
 */

export const nzadminGroupAccessRows = [
  {
    "uid": 1,
    "group_id": 1
  },
  {
    "uid": 2,
    "group_id": 2
  }
] as const

export type nzadminGroupAccessRow = (typeof nzadminGroupAccessRows)[number]
