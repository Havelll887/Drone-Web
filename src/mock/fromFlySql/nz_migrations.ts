/**
 * 表 nz_migrations — 由 scripts/generate-fly-sql-mock.mjs 从 fly.sql 自动生成
 * 请勿手改；重新生成: node scripts/generate-fly-sql-mock.mjs
 */

export const nzmigrationsRows = [
  {
    "version": 20230620180908,
    "migration_name": "Install",
    "start_time": "2025-07-22 11:47:38",
    "end_time": "2025-07-22 11:47:38",
    "breakpoint": 0
  },
  {
    "version": 20230620180916,
    "migration_name": "InstallData",
    "start_time": "2025-07-22 11:47:38",
    "end_time": "2025-07-22 11:47:38",
    "breakpoint": 0
  },
  {
    "version": 20230622221507,
    "migration_name": "Version200",
    "start_time": "2025-07-22 11:47:38",
    "end_time": "2025-07-22 11:47:38",
    "breakpoint": 0
  },
  {
    "version": 20230719211338,
    "migration_name": "Version201",
    "start_time": "2025-07-22 11:47:38",
    "end_time": "2025-07-22 11:47:38",
    "breakpoint": 0
  },
  {
    "version": 20230905060702,
    "migration_name": "Version202",
    "start_time": "2025-07-22 11:47:38",
    "end_time": "2025-07-22 11:47:38",
    "breakpoint": 0
  },
  {
    "version": 20231112093414,
    "migration_name": "Version205",
    "start_time": "2025-07-22 11:47:38",
    "end_time": "2025-07-22 11:47:38",
    "breakpoint": 0
  },
  {
    "version": 20231229043002,
    "migration_name": "Version206",
    "start_time": "2025-07-22 11:47:38",
    "end_time": "2025-07-22 11:47:39",
    "breakpoint": 0
  },
  {
    "version": 20250412134127,
    "migration_name": "Version222",
    "start_time": "2025-07-22 11:47:39",
    "end_time": "2025-07-22 11:47:39",
    "breakpoint": 0
  }
] as const

export type nzmigrationsRow = (typeof nzmigrationsRows)[number]
