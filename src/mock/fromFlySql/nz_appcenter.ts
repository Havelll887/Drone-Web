/**
 * 表 nz_appcenter — 由 scripts/generate-fly-sql-mock.mjs 从 fly.sql 自动生成
 * 请勿手改；重新生成: node scripts/generate-fly-sql-mock.mjs
 */

export const nzappcenterRows = [
  {
    "id": 1,
    "name": "算法盒子",
    "pic": "/storage/default/20250722/md5__87116e62c2e7afb3cb5c5928f6f12115f08a2279b0a71b0322.png",
    "introduction": "这里是介绍这里是介绍这里是介绍这里是介绍这里是介绍这里是介绍",
    "content": "<p>这里是详情这里是详情这里是详情这里是详情这里是详情这里是详情这里是详情这里是详情</p>",
    "status": 1,
    "create_time": 1753170643,
    "update_time": 1755077032
  }
] as const

export type nzappcenterRow = (typeof nzappcenterRows)[number]
