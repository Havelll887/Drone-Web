/**
 * 表 nz_security_data_recycle — 由 scripts/generate-fly-sql-mock.mjs 从 fly.sql 自动生成
 * 请勿手改；重新生成: node scripts/generate-fly-sql-mock.mjs
 */

export const nzsecurityDataRecycleRows = [
  {
    "id": 1,
    "name": "管理员",
    "controller": "auth/Admin.php",
    "controller_as": "auth/admin",
    "data_table": "admin",
    "connection": "",
    "primary_key": "id",
    "status": 1,
    "update_time": 1753156058,
    "create_time": 1753156058
  },
  {
    "id": 2,
    "name": "管理员日志",
    "controller": "auth/AdminLog.php",
    "controller_as": "auth/adminlog",
    "data_table": "admin_log",
    "connection": "",
    "primary_key": "id",
    "status": 1,
    "update_time": 1753156058,
    "create_time": 1753156058
  },
  {
    "id": 3,
    "name": "菜单规则",
    "controller": "auth/Menu.php",
    "controller_as": "auth/menu",
    "data_table": "menu_rule",
    "connection": "",
    "primary_key": "id",
    "status": 1,
    "update_time": 1753156058,
    "create_time": 1753156058
  },
  {
    "id": 4,
    "name": "系统配置项",
    "controller": "routine/Config.php",
    "controller_as": "routine/config",
    "data_table": "config",
    "connection": "",
    "primary_key": "id",
    "status": 1,
    "update_time": 1753156058,
    "create_time": 1753156058
  },
  {
    "id": 5,
    "name": "会员",
    "controller": "user/User.php",
    "controller_as": "user/user",
    "data_table": "user",
    "connection": "",
    "primary_key": "id",
    "status": 1,
    "update_time": 1753156058,
    "create_time": 1753156058
  },
  {
    "id": 6,
    "name": "数据回收规则",
    "controller": "security/DataRecycle.php",
    "controller_as": "security/datarecycle",
    "data_table": "security_data_recycle",
    "connection": "",
    "primary_key": "id",
    "status": 1,
    "update_time": 1753156058,
    "create_time": 1753156058
  }
] as const

export type nzsecurityDataRecycleRow = (typeof nzsecurityDataRecycleRows)[number]
