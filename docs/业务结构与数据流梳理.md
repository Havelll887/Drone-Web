# DRONE Web 业务结构与数据流梳理

> **飞控管理系统（需求图）功能是否有、对应到哪里**：见同目录 [`FEATURE_MAPPING_FLIGHT_CONTROL.md`](./FEATURE_MAPPING_FLIGHT_CONTROL.md)（逐项对照表）。

## 1. 项目业务结构总览

### 1.1 项目定位
- 这是一个以后台管理为核心的前端系统，主入口为 `/admin`。
- 业务场景聚焦在无人机相关管理：设备（机场/无人机）、航线、任务、飞行记录、安全治理与系统配置。
- 前端负责页面渲染、动态路由、权限控制、数据编排；后端负责菜单权限、业务数据与执行逻辑。

### 1.2 技术与运行形态
- 技术主干：`Vue 3 + Vite + Vue Router + Pinia + Element Plus + i18n + Axios`。
- 路由形态：后台多数页面通过后端返回 `menus` 动态注册。
- 数据形态：支持双通道
  - Mock 模式：`VITE_MOCK='true'` 时走 `src/mock/flySqlMockApi.ts`
  - 真实后端：关闭 Mock 后走 `VITE_AXIOS_BASE_URL`

### 1.3 关键目录职责（业务视角）
- `src/views/backend`：后台业务页面（主业务）
- `src/api/backend`：后台专用 API 封装
- `src/api/common.ts`：通用请求与 `baTableApi`（大量 CRUD 页面复用）
- `src/stores`：全局状态（项目、航线、MQTT、任务执行态等）
- `src/mock`：本地免后端数据与接口模拟
- `src/router`：静态入口和动态路由承载

---

## 2. 模块清单（页面路径 / 接口路径 / 权限点 / 接入状态）

> 说明：`是否已接真实后端` 指代码已具备真实接口调用能力，不等于当前环境已关闭 Mock。

| 模块 | 页面路径（示例） | 接口路径（示例） | 关键权限点（推断） | 是否已接真实后端 |
|---|---|---|---|---|
| 登录与后台初始化 | `src/views/backend/login.vue` | `src/api/backend/index.ts`（`/admin/Index/login`、`/admin/Index/index`） | `login`、`index`（菜单拉取） | 是 |
| 管理员管理 | `src/views/backend/auth/admin/index.vue` | `baTableApi('/admin/auth.Admin/')` | `index/add/edit/del/sortable` | 是 |
| 角色组管理 | `src/views/backend/auth/group/index.vue` | `baTableApi('/admin/auth.Group/')` + `src/api/backend/auth/group.ts` | `index/add/edit/del` + 规则分配 | 是 |
| 权限规则 | `src/views/backend/auth/rule/index.vue` | `baTableApi('/admin/auth.Rule/')` | `index/add/edit/del/sortable` | 是 |
| 管理日志 | `src/views/backend/auth/adminLog/index.vue` | `baTableApi('/admin/auth.AdminLog/')` | `index` | 是 |
| 用户中心 | `src/views/backend/user/*` | `baTableApi('/admin/user.User/')`、`/admin/user.Group/`、`/admin/user.Rule/` | `index/add/edit/del` | 是 |
| 积分/余额日志 | `src/views/backend/user/scoreLog/index.vue`、`moneyLog/index.vue` | `src/api/backend/user/scoreLog.ts`、`moneyLog.ts` | `index/add` | 是 |
| 安全治理 | `src/views/backend/security/*` | `src/api/backend/security/*.ts` | `index/add`、`rollback`、`restore` | 是 |
| 设备管理 | `src/views/backend/equipment/*` | `baTableApi('/admin/Equipment/')`、`/admin/equipment.Aircraft/`、`/admin/equipment.load/` | `index/add/edit/del` | 是 |
| 航线管理 | `src/views/backend/airline/index.vue`、`src/views/backend/flightSpace/tabs/shipLanes.vue` | `baTableApi('/admin/Airline/')` + `src/config/flyApi.ts` | `index/add/edit/del/export` | 是 |
| 任务管理 | `src/views/backend/flighttask/index.vue` + `flightSpace` 任务组件 | `baTableApi('/admin/Flighttask/')` | `index/add/edit/del/cancel/export` | 是 |
| 飞行记录 | `src/views/backend/flightrecord/index.vue` | 以 `Flighttask` 为主数据源，按 `equipment_id`/时间筛选 | 查询、导出 | 是 |
| 固件升级 | `src/views/backend/firmware/*` | `src/api/backend/firmware/index.ts` | 固件版本/升级任务 CRUD | 是 |
| 系统更新 | `src/views/backend/system/update/index.vue` | `src/api/backend/system/update.ts` | 包管理、更新动作 | 是 |
| 例行配置/附件 | `src/views/backend/routine/*` | `src/api/backend/routine/*` + `baTableApi('/admin/routine.Attachment/')` | `index/postData/del` | 是 |

---

## 3. 无人机、任务、航线数据流程（重点）

## 3.1 实体关系
- `Project`（项目）是业务容器
- `Equipment`（设备/机场/无人机执行载体）属于项目
- `airline.Floder`（航线库文件夹）属于项目
- `Airline`（航线）属于项目与航线库
- `Flighttask`（任务）绑定 `airline_id + equipment_id`
- MQTT 提供执行态与设备实时状态

## 3.2 主链路（从建模到执行）
1. 选择项目 `project_id`
2. 拉取该项目设备列表（`/admin/Equipment/index`）和航线库（`/admin/airline.Floder/index`）
3. 在航线库中新建/编辑航线：
   - 地图上采点与航点编辑（flightSpace）
   - 生成 `template.kml` 和 `wayline.wpml`
   - 上传文件后，组装 `kmz_json` 等字段写入 `Airline`
4. 创建任务（`Flighttask`）时绑定：
   - `airline_id`（执行哪条航线）
   - `equipment_id`（由哪台设备执行）
   - `execute_time` 与返航/失控策略参数
5. 任务执行期：
   - 通过 MQTT 感知设备和无人机状态
   - 若检测到执行中任务（`status=in_progress`），前端可反查航线详情并跳转飞行空间回显
6. 飞行记录查看：
   - 以任务数据为主按设备/时间筛选
   - 支持导出

---

## 4. 关键文件索引（便于继续追踪）

### 4.1 航线相关
- `src/views/backend/flightSpace/tabs/shipLanes.vue`
- `src/views/backend/flightSpace/components/add-ship.vue`
- `src/stores/shipLanes.ts`
- `src/config/flyApi.ts`

### 4.2 任务相关
- `src/views/backend/flighttask/index.vue`
- `src/views/backend/flightSpace/components/add-assignment1.vue`
- `src/stores/cockpit.ts`

### 4.3 设备与实时态
- `src/stores/project.ts`
- `src/stores/mqtt.ts`
- `src/views/backend/flightrecord/index.vue`

### 4.4 权限与入口
- `src/views/backend/login.vue`
- `src/api/backend/index.ts`
- `src/utils/common.ts`（`auth`）
- `src/utils/directives.ts`（`v-auth`）

---

## 5. 当前联调状态判断
- 代码已经普遍接入真实后端接口（并非纯 Mock 页面）。
- 当前开发环境默认开启 Mock：`.env.development` 中 `VITE_MOCK='true'`。
- 若要真实联调，需要关闭 Mock 并确认 `VITE_AXIOS_BASE_URL` 指向可用后端。

---

## 6. 可执行的联调建议（简版）
1. 先验证登录与菜单下发（`/admin/Index/login`、`/admin/Index/index`）。
2. 再验证实体链路字段一致性：`project_id -> airline_floder_id -> airline_id -> equipment_id -> flighttask`。
3. 联调航线保存链路：文件上传（KML/WPML）与 `kmz_json` 存储格式。
4. 联调任务执行态：`Flighttask.status` 与 MQTT 实时状态是否一致。
5. 最后验证飞行记录筛选和导出。

---

## 7. 飞控管理系统需求功能对照（摘要）

产品侧「飞控管理系统」五大模块（任务管理、飞行控制、数据采集、成果管理、历史记录）与本仓库前端的逐项对应关系（含：**已覆盖 / 部分 / 未体现** 及代码路径）已单独维护，避免本文过长：

- 详见：**[`docs/FEATURE_MAPPING_FLIGHT_CONTROL.md`](./FEATURE_MAPPING_FLIGHT_CONTROL.md)**

**一句话结论**：航线/任务/三维编辑、视频直播、MQTT 设备态、飞行记录与管理日志与需求图重合度高；「任务模板」「成果下载中心」「历史轨迹回放」「独立传感数据页」以及完整的指点飞行/云台遥控 UI 等多为部分能力或未单独做成功能模块。

---

## 8. 仓库目录结构（前端工程）

以下为仓库根目录与 `src` 一级结构说明（不含 `node_modules`）。路径相对于仓库根目录。

### 8.1 根目录

| 路径 | 作用 |
|------|------|
| `index.html` | Vite 入口 HTML，挂载 `#app` |
| `vite.config.ts` | Vite 构建、别名、插件（含 Mars3d 外部化等） |
| `tsconfig.json` | TypeScript 编译选项 |
| `vitest.config.ts` | 单元测试配置 |
| `package.json` / 锁文件 | 依赖与脚本（`dev`/`build`/`test` 等） |
| `.env.development` / `.env.production` | 环境变量（如 `VITE_MOCK`、`VITE_AXIOS_BASE_URL`、声网/直播相关） |
| `eslint.config.js`、`.prettierrc.js`、`.editorconfig` | 代码风格与校验 |
| `public/` | 构建时原样拷贝的静态资源（如 `config/mapConfig.json`、`model/*.gltf`、仪表盘图片） |
| `scripts/` | 工程脚本（如 `generate-fly-sql-mock.mjs` 从 SQL 生成 Mock 数据） |
| `types/` | 全局类型补充（如 `tableRenderer.d.ts`） |
| `docs/` | **项目文档**（业务分析、功能对照、README 等，见 §9） |
| `src/` | **应用源码主目录**（见 §8.2） |

### 8.2 `src/` 一级目录

| 路径 | 作用 |
|------|------|
| `main.ts` | 应用启动：创建 Vue 应用、注册 Pinia/Router/i18n 等 |
| `App.vue` | 根组件（布局壳、全局逻辑如媒体库配置等） |
| `api/` | 按端划分的接口封装：`backend/`（管理端 CRUD）、`frontend/`（会员端）、`common.ts`（`baTableApi` 等通用请求） |
| `assets/` | 静态资源（图片、SVG 等），由构建工具处理 |
| `components/` | 跨页面复用组件（表格、表单控件、RTMP 播放器、验证码等） |
| `config/` | 运行时配置与常量：`flyApi.ts`（航线相关接口路径）、`live.ts`、`disposition.ts`（声网/设备默认项）、`eorr.ts`（错误码映射）等 |
| `lang/` | 国际化：后台/前台/公共文案与 `autoload` |
| `layouts/` | 布局骨架：前台 `frontend/` 容器与菜单 |
| `mock/` | Mock 数据与拦截：`flySqlMockApi.ts`、`fromFlySql/` 表数据、`setupFlySqlMock.ts` |
| `router/` | 路由静态定义与动态路由挂载逻辑 |
| `services/` | 直播会话等业务服务：`LiveSessionManager.ts`、`liveService*.ts` |
| `stores/` | Pinia 状态：项目、航线、MQTT、地图、媒体模式等 |
| `styles/` | 全局样式 |
| `utils/` | 工具：Axios 实例、`baTable` 表格逻辑、`mqttSdk.ts`（DJI MQTT 封装）等 |
| `views/` | 页面级视图：`backend/`（管理后台主体）、`frontend/`（会员站）、`common/error`（401/404） |

### 8.3 无人机业务相关重点子路径（`src/views/backend`）

| 路径 | 作用 |
|------|------|
| `flightSpace/` | **飞行空间**：三维地图、航线 Tab、任务 Tab、机场/项目、直播弹窗、航点编辑等 |
| `flighttask/` | **飞行任务**列表与表单（`baTable` + `/admin/Flighttask/`） |
| `flightrecord/` | **飞行记录**（任务维度列表、媒体上传状态、导出） |
| `airline/` | **航线**列表与编辑表单（与飞行空间航线编辑配合） |
| `equipment/` | **设备**（机场/无人机/负载等） |
| `project/` | **项目**及项目下用户/管理员 |
| `algorithmbox/`、`valgorithmbox/` | **算法盒子 / 视觉算法中心**（配置与详情预览类页面） |
| `routine/` | **例行配置、附件**等运维向功能 |
| `firmware/` | 固件版本与升级任务 |
| `auth/`、`user/`、`security/`、`system/` | 权限、用户、安全治理、系统更新等 BuildAdmin 常规模块 |

---

## 9. `docs` 目录文件说明

| 文件 | 作用 |
|------|------|
| `README.md` | 产品与技术栈概述、部署环境、截图说明（面向仓库读者的总览） |
| `PROJECT_BUSINESS_ANALYSIS.md` | **本文档**：业务模块与接口清单、航线-任务-设备数据流、关键文件索引、联调建议、目录结构说明 |
| `FEATURE_MAPPING_FLIGHT_CONTROL.md` | **飞控管理系统需求图**与代码实现的**逐项对照表**（已覆盖/部分/未体现） |
| `*.png` 等图片 | 文档或 README 中引用的示意图（若存在） |

如需把需求图嵌入文档，可将图片固定放在 `docs/` 并在上述对照表中引用相对路径。

