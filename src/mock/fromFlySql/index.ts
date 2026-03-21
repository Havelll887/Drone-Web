/**
 * fly.sql 静态数据入口（自动生成）
 * 源文件: fly.sql
 * 生成时间: 2026-03-20T02:52:09.263Z
 *
 * 重新生成:
 *   node scripts/generate-fly-sql-mock.mjs
 */

export * from './nz_admin'
export * from './nz_admin_group'
export * from './nz_admin_group_access'
export * from './nz_admin_rule'
export * from './nz_algorithmbox'
export * from './nz_appcenter'
export * from './nz_captcha'
export * from './nz_config'
export * from './nz_djilog'
export * from './nz_equipment_aircraft'
export * from './nz_equipment_load'
export * from './nz_hms'
export * from './nz_migrations'
export * from './nz_security_data_recycle'
export * from './nz_security_sensitive_data'
export * from './nz_security_sensitive_data_log'
export * from './nz_token'
export * from './nz_user'
export * from './nz_user_group'
export * from './nz_user_rule'
export * from './nz_valgorithmbox'

/** 各表行数摘要 */
export const flySqlMockMeta = [
    {
        "table": "nz_admin",
        "rows": 1,
        "export": "nzadminRows"
    },
    {
        "table": "nz_admin_group",
        "rows": 4,
        "export": "nzadminGroupRows"
    },
    {
        "table": "nz_admin_group_access",
        "rows": 2,
        "export": "nzadminGroupAccessRows"
    },
    {
        "table": "nz_admin_rule",
        "rows": 231,
        "export": "nzadminRuleRows"
    },
    {
        "table": "nz_algorithmbox",
        "rows": 1,
        "export": "nzalgorithmboxRows"
    },
    {
        "table": "nz_appcenter",
        "rows": 1,
        "export": "nzappcenterRows"
    },
    {
        "table": "nz_captcha",
        "rows": 1,
        "export": "nzcaptchaRows"
    },
    {
        "table": "nz_config",
        "rows": 20,
        "export": "nzconfigRows"
    },
    {
        "table": "nz_djilog",
        "rows": 247,
        "export": "nzdjilogRows"
    },
    {
        "table": "nz_equipment_aircraft",
        "rows": 1,
        "export": "nzequipmentAircraftRows"
    },
    {
        "table": "nz_equipment_load",
        "rows": 1,
        "export": "nzequipmentLoadRows"
    },
    {
        "table": "nz_hms",
        "rows": 3517,
        "export": "nzhmsRows"
    },
    {
        "table": "nz_migrations",
        "rows": 8,
        "export": "nzmigrationsRows"
    },
    {
        "table": "nz_security_data_recycle",
        "rows": 6,
        "export": "nzsecurityDataRecycleRows"
    },
    {
        "table": "nz_security_sensitive_data",
        "rows": 3,
        "export": "nzsecuritySensitiveDataRows"
    },
    {
        "table": "nz_security_sensitive_data_log",
        "rows": 8,
        "export": "nzsecuritySensitiveDataLogRows"
    },
    {
        "table": "nz_token",
        "rows": 19,
        "export": "nztokenRows"
    },
    {
        "table": "nz_user",
        "rows": 1,
        "export": "nzuserRows"
    },
    {
        "table": "nz_user_group",
        "rows": 1,
        "export": "nzuserGroupRows"
    },
    {
        "table": "nz_user_rule",
        "rows": 6,
        "export": "nzuserRuleRows"
    },
    {
        "table": "nz_valgorithmbox",
        "rows": 1,
        "export": "nzvalgorithmboxRows"
    }
] as const
