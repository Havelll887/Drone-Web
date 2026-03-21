/**
 * 表 nz_algorithmbox — 由 scripts/generate-fly-sql-mock.mjs 从 fly.sql 自动生成
 * 请勿手改；重新生成: node scripts/generate-fly-sql-mock.mjs
 */

export const nzalgorithmboxRows = [
  {
    "id": 1,
    "appcenter_id": 1,
    "avatar": "/storage/default/20250722/md5__87116e62c2e7afb3cb5c5928f6f12115f08a2279b0a71b0322.png",
    "name": "某某算法",
    "pic": "/storage/default/20250813/md5__87116e62c2e7afb3cb5c5928f6f12115f08a2279b0a71b0322.png",
    "introduction": "这里是简介这里是简介这里是简介这里是简介这里是简介这里是简介这里是简介这里是简介这里是简介这里是简介",
    "content": "<p>这里是内容这里是内容这里是内容这里是内容这里是内容这里是内容这里是内容这里是内容这里是内容这里是内容</p>",
    "create_time": 1753170882,
    "update_time": 1755075636
  }
] as const

export type nzalgorithmboxRow = (typeof nzalgorithmboxRows)[number]
