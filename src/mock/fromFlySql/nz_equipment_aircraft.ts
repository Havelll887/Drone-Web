/**
 * 表 nz_equipment_aircraft — 由 scripts/generate-fly-sql-mock.mjs 从 fly.sql 自动生成
 * 请勿手改；重新生成: node scripts/generate-fly-sql-mock.mjs
 */

export const nzequipmentAircraftRows = [
  {
    "id": 1,
    "name": "M3D",
    "pic": "/storage/default/20250722/md5__87116e62c2e7afb3cb5c5928f6f12115f08a2279b0a71b0322.png",
    "firmware_version": "1.0",
    "scenarios": "这里是应用场景这里是应用场景这里是应用场景这里是应用场景这里是应用场景这里是应用场景这里是应用场景",
    "content": "<p>这里是详情这里是详情这里是详情这里是详情这里是详情这里是详情这里是详情</p>",
    "update_time": 1755078284,
    "create_time": 1755078284
  }
] as const

export type nzequipmentAircraftRow = (typeof nzequipmentAircraftRows)[number]
