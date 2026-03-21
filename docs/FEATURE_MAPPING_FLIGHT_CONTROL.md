# 飞控管理系统（需求图）与本仓库前端功能对照

> 对照对象：产品侧「飞控管理系统」五大业务模块及子功能。  
> 结论粒度：**代码中是否具备可对应能力**（含部分实现、仅协议/错误码预留、或依赖后端与菜单配置）。  
> 详细业务数据流仍以 [`PROJECT_BUSINESS_ANALYSIS.md`](./PROJECT_BUSINESS_ANALYSIS.md) 为准。

---

## 图例

| 状态 | 含义 |
|------|------|
| **已覆盖** | 有明确页面或组件承载，主流程可走到 |
| **部分** | 有能力雏形、子能力、或仅类型/协议/错误码层面，与图中命名不完全一致 |
| **未体现** | 当前前端未检索到对应实现（不排除后端或后续菜单接入） |

---

## 1. 任务管理

| 图中子功能 | 状态 | 本仓库对应说明（路径/模块） |
|------------|------|-----------------------------|
| 飞行计划 | 部分 | 无独立「飞行计划」菜单命名；**航线**（`Airline`）+ **任务**（`Flighttask`，含计划名称等字段）共同承担计划类能力。列表页：`src/views/backend/airline/`、`src/views/backend/flighttask/` |
| 飞行任务 | 已覆盖 | `src/views/backend/flighttask/index.vue`；飞行空间内任务 Tab：`src/views/backend/flightSpace/tabs/assignment.vue` 及 `components/add-assignment*.vue` |
| 计划编排 | 部分 | 任务创建/周期与时间相关表单在飞行空间任务组件中（如 `add-assignment1.vue`、`assignment/datePicker.vue`、`cycle.vue`）；与图中「编排台」式产品形态可能仍有差距 |
| 任务模板 | 未体现 | 未发现独立「任务模板」CRUD 模块；航线库/航线保存可作为工程上的「模板」替代，但产品概念不同 |
| 航线配置 | 已覆盖 | 航线列表与表单：`src/views/backend/airline/`；三维编辑与航点：`src/views/backend/flightSpace/tabs/shipLanes.vue`、`components/addShipLanes.vue`、`stores/shipLanes.ts`、`config/flyApi.ts` |

---

## 2. 飞行控制

| 图中子功能 | 状态 | 本仓库对应说明（路径/模块） |
|------------|------|-----------------------------|
| 视频直播 | 已覆盖 | 声网 / RTMP：`src/services/LiveSessionManager.ts`、`liveService.ts`、`liveServiceV2.ts`；机舱/无人机浮窗：`flightSpace/components/cabinPop.vue`、`dronePop.vue`；播放器：`src/components/rtmpLive/`；配置：`src/config/live.ts`、`disposition.ts` |
| 航线预览 | 已覆盖 | Mars3D 场景与航线绘制：`src/views/backend/flightSpace/map/index.vue`、`tabs/shipLanes.vue`、`tabs/logotype.vue`（模型/视角 `flyTo`） |
| 态势感知 | 部分 | 设备/无人机状态经 **MQTT** 进入前端：`src/stores/mqtt.ts`；地图上跟随/飞至：`flightSpace/index.vue` 等。无单独命名为「态势感知」的大屏模块 |
| 指点飞行 | 部分 | 错误码文案已覆盖（`src/config/eorr.ts`）；通用 MQTT 下发封装 `DJIoperations.sendServices`（`src/utils/mqttSdk.ts`）可扩展，**未见独立「指点飞行」UI 与专用 method 封装** |
| 放大变焦 | 部分 | 航线动作类型含变焦（`src/views/backend/flightSpace/type/shipLanes-type.ts`）；`dronePop.vue` 中变焦区域多为占位；错误码支持变焦类失败提示 |
| 远程控制 | 部分 | `mqttSdk.ts` 中 **返航 / 取消返航 / 航线暂停恢复 / 进入 DRC / 飞行与负载控制权** 等；直播浮窗当前主要暴露返航与航线暂停恢复（`dronePop.vue`），非完整遥控器式 HMI |
| 拍照录像 | 部分 | **航线航点动作**支持拍照、录像等（`shipLanes-type.ts`、`waypoint-edit.vue`）；直播窗口未集成一键拍照/录像按钮为主流程 |
| 云台控制 | 部分 | 航点动作含云台俯仰/转动等（同上类型定义）；**无独立实时云台控制面板** 与图中「飞控台」一一对应 |

---

## 3. 数据采集

| 图中子功能 | 状态 | 本仓库对应说明（路径/模块） |
|------------|------|-----------------------------|
| 采集任务 | 部分 | 业务上多由 **飞行任务** 执飞完成采集；无单独「采集任务」菜单与页面 |
| 采集素材 | 部分 | 飞行空间「媒体库」Tab：`src/views/backend/flightSpace/tabs/mediaLibrary.vue`（当前偏展示/占位，需结合后端媒体接口完善） |
| 航点设置 | 已覆盖 | `src/views/backend/flightSpace/components/waypoint-edit.vue`、`map-option.vue`（上下文菜单与地图交互）、`stores/shipLanes.ts` |
| 生成模板 | 已覆盖 | 航线侧生成 `template.kml` / `wayline.wpml` 并组装入库（见 `PROJECT_BUSINESS_ANALYSIS.md` §3.2 主链路） |

---

## 4. 成果管理

| 图中子功能 | 状态 | 本仓库对应说明（路径/模块） |
|------------|------|-----------------------------|
| 成果生成 | 部分 | **算法盒子** `src/views/backend/algorithmbox/`（偏算法/能力配置）；真正「生成」多在后端或设备侧，前端以配置与列表为主 |
| 成果预览 | 部分 | **视觉算法中心**详情：`src/views/backend/valgorithmbox/detail/index.vue`（图文介绍类预览） |
| 成果下载 | 未体现 | 未发现统一「成果包下载中心」页面；媒体/任务维度下载需结合后端能力与菜单是否开放 |

---

## 5. 历史记录

| 图中子功能 | 状态 | 本仓库对应说明（路径/模块） |
|------------|------|-----------------------------|
| 操作记录 | 已覆盖 | 管理日志：`src/views/backend/auth/adminLog/` |
| 历史回放 | 部分 | **飞行记录**为任务维度列表与媒体上传状态：`src/views/backend/flightrecord/index.vue`（非轨迹/视频时间轴式「回放」产品） |
| 传感数据 | 部分 | MQTT **OSD / state** 等 topic 订阅与类型：`src/stores/mqtt.ts`、`src/utils/mqtt/types.ts`；无「传感数据」独立查询与导出页 |
| 手动上传 | 部分 | 例行附件等：`src/views/backend/routine/attachment/`；通用上传：`src/components/baInput/components/baUpload.vue` |
| 成果上传 | 部分 | 飞行记录表格中 **媒体文件上传进度**（`media_upload` / `media_total` 等字段展示）；非通用「成果上传」入口命名 |

---

## 6. 小结

- 与本仓库 **契合度最高** 的是：**航线配置、任务管理、三维航线编辑、视频直播、MQTT 设备态、飞行记录列表、管理操作日志**。  
- 与图中 **命名或形态差距较大** 的是：**任务模板、采集任务/素材独立模块、成果下载中心、历史轨迹回放、独立传感数据页、完整指点飞行与云台/变焦遥控 UI**（部分仅有协议层或占位）。

若产品要求与上图 **逐项同名同形态**，需要在现有 `flightSpace`、直播浮窗、`mqttSdk` 上继续补页面与指令封装，并依赖后端接口与菜单权限下发。
