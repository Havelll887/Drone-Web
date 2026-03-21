# fly.sql → 静态 TS 数据

本目录由脚本从后端仓库的 `deploy/docker/db-init/fly.sql` **自动解析 `INSERT` 语句**生成，用于不接后端时的本地 Mock / 联调参考。

## 重新生成

在项目根目录执行（请把路径改成你本机的 `fly.sql`）：

```bash
node scripts/generate-fly-sql-mock.mjs "C:\path\to\NexusHive-master\deploy\docker\db-init\fly.sql"
```

或设置环境变量 `FLY_SQL_PATH` 后执行：

```bash
node scripts/generate-fly-sql-mock.mjs
```

跳过超大表（可选）：

```bash
set SKIP_TABLES=nz_hms,nz_djilog
node scripts/generate-fly-sql-mock.mjs "...\fly.sql"
```

## 当前 dump 里**没有 INSERT 行**的表（需自行 Mock）

`fly.sql` 里虽有 `CREATE TABLE`，但 **Records 区块为空** 的业务表示例：

- `nz_project`（项目）
- `nz_equipment`（设备）
- `nz_airline` / `nz_airline_floder`
- `nz_flighttask` / `nz_flightrecord` 等

这些不会出现在自动生成文件中；若页面需要，请在业务里手写少量假数据或导入带数据的 SQL 后再生成。

## 在代码中引用

```ts
import { nzadminRuleRows, nzconfigRows, flySqlMockMeta } from '/@/mock/fromFlySql'

// 菜单规则行数
console.log(flySqlMockMeta.find((m) => m.table === 'nz_admin_rule')?.rows)
```

## 导出说明

- 每个表一个 `nz_*.ts` 文件，导出名为 **去掉下划线并 camelCase + `Rows`**，例如 `nz_admin_rule` → `nzadminRuleRows`（见各文件底部 `export const`）。
- `index.ts` 汇总 `export *` 与 `flySqlMockMeta` 元数据。
