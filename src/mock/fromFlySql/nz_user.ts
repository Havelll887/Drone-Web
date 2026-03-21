/**
 * 表 nz_user — 由 scripts/generate-fly-sql-mock.mjs 从 fly.sql 自动生成
 * 请勿手改；重新生成: node scripts/generate-fly-sql-mock.mjs
 */

export const nzuserRows = [
  {
    "id": 1,
    "group_id": 1,
    "username": "user",
    "nickname": "User",
    "email": "18888888888@qq.com",
    "mobile": "18888888888",
    "avatar": "",
    "gender": 2,
    "birthday": "2025-07-22",
    "money": 0,
    "score": 0,
    "last_login_time": null,
    "last_login_ip": "",
    "login_failure": 0,
    "join_ip": "",
    "join_time": null,
    "motto": "",
    "password": "$2y$10$VlkLVtlYB9Se9dcQcDLWOuMVpo1ubzImhlNFnT6NYYymYjouzfs7.",
    "salt": "",
    "status": "enable",
    "update_time": 1753156058,
    "create_time": 1753156058
  }
] as const

export type nzuserRow = (typeof nzuserRows)[number]
