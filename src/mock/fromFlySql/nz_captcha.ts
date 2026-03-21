/**
 * 表 nz_captcha — 由 scripts/generate-fly-sql-mock.mjs 从 fly.sql 自动生成
 * 请勿手改；重新生成: node scripts/generate-fly-sql-mock.mjs
 */

export const nzcaptchaRows = [
  {
    "key": "7392a8228ca3a28442d5d0dae8d1e3f2",
    "code": "5bd2b103bf28cdaef8d73e58b2511a51",
    "captcha": "{\"text\":[{\"size\":23,\"icon\":false,\"text\":\"军\",\"width\":27,\"height\":26,\"x\":317,\"y\":91},{\"size\":19,\"icon\":true,\"text\":\"<飞机>\",\"width\":41,\"height\":32,\"name\":\"aeroplane\",\"x\":97,\"y\":95}],\"width\":350,\"height\":200}",
    "create_time": 1761121926,
    "expire_time": 1761122526
  }
] as const

export type nzcaptchaRow = (typeof nzcaptchaRows)[number]
