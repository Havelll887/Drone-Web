/**
 * 表 nz_valgorithmbox — 由 scripts/generate-fly-sql-mock.mjs 从 fly.sql 自动生成
 * 请勿手改；重新生成: node scripts/generate-fly-sql-mock.mjs
 */

export const nzvalgorithmboxRows = [
  {
    "id": 1,
    "name": "某某算法",
    "avatar": "/storage/default/20250722/md5__87116e62c2e7afb3cb5c5928f6f12115f08a2279b0a71b0322.png",
    "introduction": "某某算法n某某算法n某某算法",
    "content": null,
    "create_time": 1753171048,
    "update_time": 1753171048
  }
] as const

export type nzvalgorithmboxRow = (typeof nzvalgorithmboxRows)[number]
