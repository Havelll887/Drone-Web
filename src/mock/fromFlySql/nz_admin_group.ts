/**
 * 表 nz_admin_group — 由 scripts/generate-fly-sql-mock.mjs 从 fly.sql 自动生成
 * 请勿手改；重新生成: node scripts/generate-fly-sql-mock.mjs
 */

export const nzadminGroupRows = [
  {
    "id": 1,
    "pid": 0,
    "name": "超级管理组",
    "rules": "*",
    "status": 1,
    "update_time": 1753156058,
    "create_time": 1753156058
  },
  {
    "id": 2,
    "pid": 1,
    "name": "一级管理员",
    "rules": "1,89,146,103,174,180,179,178,177,176,175,140,145,144,143,142,141,104,173,109,108,107,106,105,90,94,95,93,92,91,217,216,215,214,167,172,171,170,169,168,122,165,127,126,125,124,123,134,166,139,138,137,136,135,226,231,230,229,228,227,232,238,237,236,235,234,233",
    "status": 1,
    "update_time": 1765762101,
    "create_time": 1753156058
  },
  {
    "id": 3,
    "pid": 2,
    "name": "二级管理员",
    "rules": "21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43",
    "status": 1,
    "update_time": 1753156058,
    "create_time": 1753156058
  },
  {
    "id": 4,
    "pid": 3,
    "name": "三级管理员",
    "rules": "1,89,55,56,60,59,58,57,61,65,64,63,62,66,70,69,68,67,71,75,74,73,72",
    "status": 1,
    "update_time": 1765710173,
    "create_time": 1753156058
  }
] as const

export type nzadminGroupRow = (typeof nzadminGroupRows)[number]
