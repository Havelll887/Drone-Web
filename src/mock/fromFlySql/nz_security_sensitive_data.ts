/**
 * 表 nz_security_sensitive_data — 由 scripts/generate-fly-sql-mock.mjs 从 fly.sql 自动生成
 * 请勿手改；重新生成: node scripts/generate-fly-sql-mock.mjs
 */

export const nzsecuritySensitiveDataRows = [
  {
    "id": 1,
    "name": "管理员数据",
    "controller": "auth/Admin.php",
    "controller_as": "auth/admin",
    "data_table": "admin",
    "connection": "",
    "primary_key": "id",
    "data_fields": "{\"username\":\"用户名\",\"mobile\":\"手机\",\"password\":\"密码\",\"status\":\"状态\"}",
    "status": 1,
    "update_time": 1753156058,
    "create_time": 1753156058
  },
  {
    "id": 2,
    "name": "会员数据",
    "controller": "user/User.php",
    "controller_as": "user/user",
    "data_table": "user",
    "connection": "",
    "primary_key": "id",
    "data_fields": "{\"username\":\"用户名\",\"mobile\":\"手机号\",\"password\":\"密码\",\"status\":\"状态\",\"email\":\"邮箱地址\"}",
    "status": 1,
    "update_time": 1753156058,
    "create_time": 1753156058
  },
  {
    "id": 3,
    "name": "管理员权限",
    "controller": "auth/Group.php",
    "controller_as": "auth/group",
    "data_table": "admin_group",
    "connection": "",
    "primary_key": "id",
    "data_fields": "{\"rules\":\"权限规则ID\"}",
    "status": 1,
    "update_time": 1753156058,
    "create_time": 1753156058
  }
] as const

export type nzsecuritySensitiveDataRow = (typeof nzsecuritySensitiveDataRows)[number]
