/**
 * 表 nz_admin — 由 scripts/generate-fly-sql-mock.mjs 从 fly.sql 自动生成
 * 请勿手改；重新生成: node scripts/generate-fly-sql-mock.mjs
 */

export const nzadminRows = [
  {
    "id": 1,
    "username": "admin",
    "nickname": "Admin",
    "avatar": "",
    "email": "admin@buildadmin.com",
    "mobile": "18888888888",
    "login_failure": 0,
    "last_login_time": 1765875319,
    "last_login_ip": "117.172.176.208",
    "password": "$2y$10$XXDtI.rloDie12L6/wL4mepvqx9M6b0JyLEMWXM1/vjt.76MQZmni",
    "salt": "",
    "motto": "",
    "status": "enable",
    "update_time": 1765875319,
    "create_time": 1753156058,
    "hospital": null,
    "keshi": null
  }
] as const

export type nzadminRow = (typeof nzadminRows)[number]
