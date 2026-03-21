/**
 * 表 nz_user_group — 由 scripts/generate-fly-sql-mock.mjs 从 fly.sql 自动生成
 * 请勿手改；重新生成: node scripts/generate-fly-sql-mock.mjs
 */

export const nzuserGroupRows = [
  {
    "id": 1,
    "name": "默认分组",
    "rules": "*",
    "status": 1,
    "update_time": 1753156058,
    "create_time": 1753156058
  }
] as const

export type nzuserGroupRow = (typeof nzuserGroupRows)[number]
