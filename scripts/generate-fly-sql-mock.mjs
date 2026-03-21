/**
 * 从 NexusHive fly.sql 提取 INSERT 数据，生成 src/mock/fromFlySql/*.ts
 *
 * 用法:
 *   node scripts/generate-fly-sql-mock.mjs [fly.sql 绝对或相对路径]
 *
 * 或设置环境变量:
 *   FLY_SQL_PATH=C:\path\to\fly.sql
 *
 * 可选:
 *   SKIP_TABLES=nz_hms,nz_djilog   — 跳过指定表（逗号分隔）
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const outDir = path.join(root, 'src', 'mock', 'fromFlySql')

const defaultSqlPath = path.resolve(
    root,
    '..',
    'NexusHive-master',
    'deploy',
    'docker',
    'db-init',
    'fly.sql'
)

const sqlPath = process.argv[2] || process.env.FLY_SQL_PATH || defaultSqlPath
const skipTables = new Set(
    (process.env.SKIP_TABLES || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
)

function parseSqlValues(inner) {
    const values = []
    let i = 0
    const n = inner.length
    while (i < n) {
        const c = inner[i]
        if (c === ' ' || c === '\t' || c === '\n' || c === '\r' || c === ',') {
            i++
            continue
        }
        if (inner.slice(i, i + 4).toUpperCase() === 'NULL' && (i + 4 >= n || /[\s,)]/.test(inner[i + 4]))) {
            values.push(null)
            i += 4
            continue
        }
        if (c === "'" || c === '"') {
            const quote = c
            i++
            let s = ''
            while (i < n) {
                if (inner[i] === '\\' && i + 1 < n) {
                    s += inner[i + 1]
                    i += 2
                    continue
                }
                if (inner[i] === quote) {
                    if (inner[i + 1] === quote) {
                        s += quote
                        i += 2
                        continue
                    }
                    i++
                    break
                }
                s += inner[i++]
            }
            values.push(s)
            continue
        }
        if (c === '-' || (c >= '0' && c <= '9')) {
            let j = i
            if (inner[j] === '-') j++
            while (j < n && inner[j] >= '0' && inner[j] <= '9') j++
            if (inner[j] === '.') {
                j++
                while (j < n && inner[j] >= '0' && inner[j] <= '9') j++
            }
            const numStr = inner.slice(i, j)
            values.push(numStr.includes('.') ? parseFloat(numStr) : parseInt(numStr, 10))
            i = j
            continue
        }
        throw new Error(`无法解析 VALUES 片段，位置 ${i}: ${inner.slice(i, i + 80)}...`)
    }
    return values
}

function extractCreateTableColumns(createBody) {
    const lines = createBody.split('\n')
    const cols = []
    for (const line of lines) {
        const m = line.match(/^\s*`([^`]+)`\s/)
        if (!m) continue
        if (/GENERATED\s+ALWAYS/i.test(line)) continue
        cols.push(m[1])
    }
    return cols
}

function parseCreateTables(sql) {
    const re = /CREATE TABLE `([^`]+)`\s*\(([\s\S]*?)\)\s*ENGINE\s*=/g
    const map = new Map()
    let m
    while ((m = re.exec(sql)) !== null) {
        const name = m[1]
        const cols = extractCreateTableColumns(m[2])
        map.set(name, cols)
    }
    return map
}

function toJsLiteral(v) {
    if (v === null) return 'null'
    if (typeof v === 'number') return Number.isFinite(v) ? String(v) : 'null'
    return JSON.stringify(v)
}

function rowsToTs(table, columns, rows) {
    const header = `/**\n * 表 ${table} — 由 scripts/generate-fly-sql-mock.mjs 从 fly.sql 自动生成\n * 请勿手改；重新生成: node scripts/generate-fly-sql-mock.mjs\n */\n\n`
    const objLines = rows.map((vals) => {
        const pairs = columns.map((col, idx) => `    ${JSON.stringify(col)}: ${toJsLiteral(vals[idx])}`)
        return `  {\n${pairs.join(',\n')}\n  }`
    })
    const varName = table
        .replace(/^nz_/, 'nz')
        .split('_')
        .map((p, i) => (i === 0 ? p : p.charAt(0).toUpperCase() + p.slice(1)))
        .join('')
    const exportName = `${varName}Rows`
    return `${header}export const ${exportName} = [\n${objLines.join(',\n')}\n] as const\n\nexport type ${exportName.replace('Rows', 'Row')} = (typeof ${exportName})[number]\n`
}

function main() {
    if (!fs.existsSync(sqlPath)) {
        console.error('找不到 SQL 文件:', sqlPath)
        console.error('请传入路径: node scripts/generate-fly-sql-mock.mjs "C:\\\\path\\\\to\\\\fly.sql"')
        process.exit(1)
    }

    const sql = fs.readFileSync(sqlPath, 'utf8')
    const tableColumns = parseCreateTables(sql)

    /** 从单行 INSERT 提取 VALUES 括号内内容（处理字符串内括号） */
    function extractValuesInner(line) {
        const m = /^INSERT INTO `([^`]+)`\s+VALUES\s*/i.exec(line)
        if (!m) return null
        let i = m[0].length
        if (line[i] !== '(') return null
        i++
        let depth = 1
        const start = i
        while (i < line.length && depth > 0) {
            const c = line[i]
            if (c === "'" || c === '"') {
                const q = c
                i++
                while (i < line.length) {
                    if (line[i] === '\\' && i + 1 < line.length) {
                        i += 2
                        continue
                    }
                    if (line[i] === q) {
                        i++
                        break
                    }
                    i++
                }
                continue
            }
            if (c === '(') depth++
            else if (c === ')') depth--
            i++
        }
        if (depth !== 0) return null
        const inner = line.slice(start, i - 1)
        return { table: m[1], inner }
    }

    const byTable = new Map()
    for (const line of sql.split(/\r?\n/)) {
        const trimmed = line.trim()
        if (!trimmed.startsWith('INSERT INTO')) continue
        const parsed = extractValuesInner(trimmed)
        if (!parsed) continue
        const { table: tbl, inner } = parsed
        if (skipTables.has(tbl)) continue
        let vals
        try {
            vals = parseSqlValues(inner)
        } catch (e) {
            console.warn(`跳过行（解析失败） ${tbl}:`, e.message)
            continue
        }
        if (!byTable.has(tbl)) byTable.set(tbl, [])
        byTable.get(tbl).push(vals)
    }

    fs.mkdirSync(outDir, { recursive: true })

    const indexExports = []
    const meta = []

    for (const [table, rows] of [...byTable.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
        const columns = tableColumns.get(table)
        if (!columns || columns.length === 0) {
            console.warn('无 CREATE TABLE 列信息，跳过:', table)
            continue
        }
        const bad = rows.find((r) => r.length !== columns.length)
        if (bad) {
            console.warn(
                `列数不匹配 ${table}: 期望 ${columns.length} 实际 ${bad.length}，跳过该表（请检查 GENERATED 列或 SQL 格式）`
            )
            continue
        }
        const safeFile = table.replace(/[^a-zA-Z0-9_]/g, '_')
        const filePath = path.join(outDir, `${safeFile}.ts`)
        fs.writeFileSync(filePath, rowsToTs(table, columns, rows), 'utf8')

        const varName = table
            .replace(/^nz_/, 'nz')
            .split('_')
            .map((p, i) => (i === 0 ? p : p.charAt(0).toUpperCase() + p.slice(1)))
            .join('')
        const exportName = `${varName}Rows`
        indexExports.push(`export * from './${safeFile}'`)
        meta.push({ table, rows: rows.length, export: exportName })
    }

    const indexTs = `/**
 * fly.sql 静态数据入口（自动生成）
 * 源文件: ${path.basename(sqlPath)}
 * 生成时间: ${new Date().toISOString()}
 *
 * 重新生成:
 *   node scripts/generate-fly-sql-mock.mjs
 */

${indexExports.join('\n')}

/** 各表行数摘要 */
export const flySqlMockMeta = ${JSON.stringify(meta, null, 4)} as const
`
    fs.writeFileSync(path.join(outDir, 'index.ts'), indexTs, 'utf8')

    console.log('已写入:', outDir)
    console.log('表数量:', meta.length, '总行数:', meta.reduce((s, m) => s + m.rows, 0))
    for (const m of meta) console.log(`  ${m.table}: ${m.rows} 行 -> ${m.export}`)
}

main()
