import type { AxiosRequestConfig } from 'axios'

import {
    nzadminGroupAccessRows,
    nzadminGroupRows,
    nzadminRuleRows,
    nzconfigRows,
    nzadminRows,
    nzequipmentAircraftRows,
    flySqlMockMeta,
} from '/@/mock/fromFlySql'
import * as flySqlData from '/@/mock/fromFlySql'

type ApiResponse<T = any> = {
    code: number
    msg: string
    data: T
    type?: string
}

type Options = {
    cancelDuplicateRequest?: boolean
    loading?: boolean
    reductDataFormat?: boolean
    showErrorMessage?: boolean
    showCodeMessage?: boolean
    showSuccessMessage?: boolean
    anotherToken?: string
}

const MOCK_UID = 1
const backendViews = import.meta.glob('/src/views/backend/**/*.vue')

function getConfigValue(name: string): any {
    const row: any = nzconfigRows.find((r) => r.name === name)
    if (!row) return ''
    return row.value
}

/** 与 import.meta.glob 返回的 key 对齐（避免 Windows / 前缀不一致导致菜单整表被过滤） */
function resolveBackendViewGlobKey(componentPath: string): string | null {
    const p = (componentPath || '').toString().trim().replace(/\\/g, '/')
    if (!p) return null
    if (p in backendViews) return p
    const keys = Object.keys(backendViews)
    const tail = p.replace(/^\//, '')
    const found = keys.find((k) => {
        const nk = k.replace(/\\/g, '/')
        return nk === p || nk.endsWith(p) || nk.endsWith('/' + tail)
    })
    return found ?? null
}

function parseGroupRules(rules: string): number[] | '*' {
    const trimmed = (rules ?? '').toString().trim()
    if (!trimmed) return []
    if (trimmed === '*') return '*'
    return trimmed
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => parseInt(s, 10))
        .filter((n) => Number.isFinite(n))
}

function buildAdminMenus(): any[] {
    const ruleMap = new Map<number, any>()
    for (const r of nzadminRuleRows as readonly any[]) {
        // 仅取启用状态
        if (r.status !== 1) continue

        // 过滤掉无法在前端找到组件的菜单，并写入 glob 真实 key 供 addRoute 使用
        if (r.type === 'menu' && r.menu_type === 'tab') {
            const globKey = resolveBackendViewGlobKey((r.component || '').toString().trim())
            if (!globKey) continue
            ruleMap.set(r.id, { ...r, component: globKey })
        } else {
            ruleMap.set(r.id, r)
        }
    }

    const allowedRuleIds = new Set<number>()
    const adminGroupIds = nzadminGroupAccessRows.filter((a) => a.uid === MOCK_UID).map((a) => a.group_id)

    let allowAll = false
    for (const gid of adminGroupIds) {
        const g: any = (nzadminGroupRows as readonly any[]).find((x) => x.id === gid)
        if (!g) continue
        const parsed = parseGroupRules(g.rules)
        if (parsed === '*') {
            allowAll = true
            break
        }
        ;(parsed as number[]).forEach((id) => allowedRuleIds.add(id))
    }

    if (allowAll) {
        for (const id of ruleMap.keys()) allowedRuleIds.add(id)
    }

    // 闭包：把允许规则的所有祖先菜单也补齐，避免子节点孤儿导致菜单树断裂
    const closure = new Set<number>(allowedRuleIds)
    for (const id of Array.from(allowedRuleIds)) {
        let cur = ruleMap.get(id)
        while (cur && cur.pid && cur.pid !== 0) {
            closure.add(cur.pid)
            cur = ruleMap.get(cur.pid)
        }
    }

    const allowedRules = Array.from(closure)
        .map((id) => ruleMap.get(id))
        .filter(Boolean)

    const nodeMap = new Map<number, any>()
    for (const row of allowedRules as readonly any[]) {
        nodeMap.set(row.id, { ...row, children: [] })
    }

    const roots: any[] = []
    for (const node of nodeMap.values()) {
        if (!node.pid) {
            roots.push(node)
            continue
        }
        const parent = nodeMap.get(node.pid)
        if (parent) parent.children.push(node)
        else roots.push(node)
    }

    // 按 weigh 排序（数值越小越靠前；与 BuildAdmin/前端常用习惯一致）
    const safeSort = (arr: any[]) => {
        arr.sort((a, b) => (a.weigh ?? 0) - (b.weigh ?? 0))
        for (const n of arr) if (n.children?.length) safeSort(n.children)
    }
    safeSort(roots)

    return roots
}

function mockSiteConfig(): any {
    const siteName = getConfigValue('site_name') || 'DRONE'
    const version = getConfigValue('version') || 'v1.0.0'
    const recordNumber = getConfigValue('record_number') || ''

    // Upload 配置字段在前端会用于文件后缀/类型校验，这里给一个安全的默认值
    const allowedSuffixes = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'pdf', 'zip', 'rar', 'doc', 'docx', 'xls', 'xlsx'].join(',')
    const allowedMimeTypes = ''

    return {
        siteName,
        version,
        cdnUrl: getConfigValue('upload_cdn_url') || '',
        apiUrl: '', // 在 mock 模式下无需真实请求
        upload: {
            mode: getConfigValue('upload_mode') || 'local',
            allowedSuffixes,
            allowedMimeTypes,
        },
        headNav: [],
        recordNumber,
        cdnUrlParams: '',
        initialize: false,
        userInitialize: false,
    }
}

function mockAdminInfo(): any {
    const admin: any =
        (nzadminRows as readonly any[]).find((a) => a.id === MOCK_UID) || (nzadminRows as readonly any[])[0]
    return {
        id: admin?.id ?? 1,
        username: admin?.username ?? 'admin',
        nickname: admin?.nickname ?? 'Admin',
        avatar: admin?.avatar ?? '',
        last_login_time: (admin?.last_login_time ?? '').toString(),
        // token 在前端 Mock 初始化时会单独填充，这里给空也可以
        token: '',
        refresh_token: '',
        super: true,
    }
}

function apiOk<T>(data: T, msg = 'OK'): ApiResponse<T> {
    return { code: 1, msg, data }
}

function apiTableOk(list: any[], total = 0, remark = ''): ApiResponse {
    return apiOk({
        list,
        total,
        remark,
    })
}

function getFlySqlRowsByTable(table: string): any[] {
    const tableName = (table || '').toString().trim()
    if (!tableName) return []
    const meta = (flySqlMockMeta as readonly any[]).find((m) => m.table === tableName)
    if (!meta?.export) return []
    const rows = (flySqlData as anyObj)[meta.export]
    return Array.isArray(rows) ? rows.map((r: any) => ({ ...r })) : []
}

export function mockAxiosResponse<Data = any>(axiosConfig: AxiosRequestConfig, options: Options = {}): ApiResponse {
    const method = (axiosConfig.method ?? 'get').toString().toLowerCase()
    const rawUrl = (axiosConfig.url ?? '').toString()
    const cleanUrl = rawUrl.split('?')[0]
    const url = cleanUrl.startsWith('http') ? new URL(cleanUrl).pathname : cleanUrl.replace(/^\/+/, '/')
    const lowerUrl = url.toLowerCase()
    const params = (axiosConfig.params ?? {}) as anyObj

    const projects = [
        { id: 1, name: '示范项目A', introduction: '电力巡检区域', longitude: '105.5646', latitude: '30.469187', is_stop: 1, wind_speed: 9, rainfall: '1' },
        { id: 2, name: '示范项目B', introduction: '园区安防巡检', longitude: '104.0657', latitude: '30.6595', is_stop: 1, wind_speed: 8, rainfall: '0' },
        { id: 3, name: '示范项目C', introduction: '河道测绘', longitude: '106.5516', latitude: '29.5630', is_stop: 0, wind_speed: 10, rainfall: '2' },
    ]

    const equipments = [
        {
            id: 1,
            project_id: 1,
            parent_id: null,
            manufacturer: '0',
            domain: 3,
            type_code: 2,
            sub_type: 0,
            model: 'DJI Dock 2',
            device_category: '3',
            nickname: '机场A-01',
            sn: '7CTXN3S00B08GE',
            firmware_version: '01.00.0900',
            mode_code: 0,
            is_initialization: '1',
            update_time: Date.now() / 1000,
            create_time: Date.now() / 1000,
        },
        {
            id: 2,
            project_id: 2,
            parent_id: null,
            manufacturer: '0',
            domain: 3,
            type_code: 3,
            sub_type: 0,
            model: 'DJI Dock 3',
            device_category: '3',
            nickname: '机场B-01',
            sn: '7CTXN3S00B08GX',
            firmware_version: '01.00.1000',
            mode_code: 4,
            is_initialization: '1',
            update_time: Date.now() / 1000,
            create_time: Date.now() / 1000,
        },
        {
            id: 3,
            project_id: 3,
            parent_id: null,
            manufacturer: '0',
            domain: 3,
            type_code: 2,
            sub_type: 0,
            model: 'DJI Dock 2',
            device_category: '3',
            nickname: '机场C-01',
            sn: '7CTXN3S00B08GY',
            firmware_version: '01.00.0800',
            mode_code: 1,
            is_initialization: '1',
            update_time: Date.now() / 1000,
            create_time: Date.now() / 1000,
        },
    ]

    const airlines = [
        {
            id: 1,
            name: '电力主线巡检',
            project_id: 1,
            equipment_id: 1,
            airline_floder_id: 1,
            drone_model_name: 'DJI Dock 2',
            kmz_json: JSON.stringify({ waypoints: [{ lng: 105.56, lat: 30.46, alt: 120 }, { lng: 105.57, lat: 30.47, alt: 130 }] }),
            update_time: Date.now() / 1000,
            create_time: Date.now() / 1000,
        },
        {
            id: 2,
            name: '园区安防路线',
            project_id: 2,
            equipment_id: 2,
            airline_floder_id: 2,
            drone_model_name: 'DJI Dock 3',
            kmz_json: JSON.stringify({ waypoints: [{ lng: 104.06, lat: 30.66, alt: 100 }, { lng: 104.07, lat: 30.67, alt: 90 }] }),
            update_time: Date.now() / 1000,
            create_time: Date.now() / 1000,
        },
        {
            id: 3,
            name: '电塔分段复检',
            project_id: 1,
            equipment_id: 1,
            airline_floder_id: 1,
            drone_model_name: 'DJI Dock 2',
            kmz_json: JSON.stringify({ waypoints: [{ lng: 105.5652, lat: 30.4688, alt: 110 }, { lng: 105.5664, lat: 30.4701, alt: 125 }] }),
            update_time: Date.now() / 1000,
            create_time: Date.now() / 1000,
        },
        {
            id: 4,
            name: '园区夜巡路线',
            project_id: 2,
            equipment_id: 2,
            airline_floder_id: 2,
            drone_model_name: 'DJI Dock 3',
            kmz_json: JSON.stringify({ waypoints: [{ lng: 104.0662, lat: 30.6601, alt: 85 }, { lng: 104.0671, lat: 30.6589, alt: 95 }] }),
            update_time: Date.now() / 1000,
            create_time: Date.now() / 1000,
        },
        {
            id: 5,
            name: '河道断面测绘',
            project_id: 3,
            equipment_id: 3,
            airline_floder_id: 3,
            drone_model_name: 'DJI Dock 2',
            kmz_json: JSON.stringify({ waypoints: [{ lng: 106.5508, lat: 29.5623, alt: 120 }, { lng: 106.5522, lat: 29.5637, alt: 118 }] }),
            update_time: Date.now() / 1000,
            create_time: Date.now() / 1000,
        },
    ]

    const airlineFolders = [
        {
            id: 1,
            name: '电力巡检航线库',
            introduction: '用于示范项目A的日常电力线路巡检',
            lon: '105.564600',
            lat: '30.469187',
            project_id: 1,
            update_time: Date.now() / 1000,
            create_time: Date.now() / 1000,
        },
        {
            id: 2,
            name: '园区安防航线库',
            introduction: '用于示范项目B的园区周界和重点区域巡检',
            lon: '104.065700',
            lat: '30.659500',
            project_id: 2,
            update_time: Date.now() / 1000,
            create_time: Date.now() / 1000,
        },
        {
            id: 3,
            name: '河道测绘航线库',
            introduction: '用于示范项目C的河道地形测绘与复飞对比',
            lon: '106.551600',
            lat: '29.563000',
            project_id: 3,
            update_time: Date.now() / 1000,
            create_time: Date.now() / 1000,
        },
    ]

    const flightTasks = [
        {
            id: 1,
            name: 'A区上午电力巡检',
            project_id: 1,
            equipment_id: 1,
            airline_id: 1,
            task_type: '1',
            execute_time: '2026-03-20 10:00:00',
            end_time: '2026-03-20 10:21:18',
            status: 'ok',
            error_code: null,
            media_total: 48,
            media_upload_num: 48,
            create_time: '2026-03-19 18:20:00',
            airline: { name: '电力主线巡检' },
            equipment: { nickname: '机场A-01' },
            admin: { nickname: '系统管理员' },
        },
        {
            id: 2,
            name: 'B区安防例行巡检',
            project_id: 2,
            equipment_id: 2,
            airline_id: 2,
            task_type: '0',
            execute_time: '2026-03-20 11:00:00',
            end_time: '2026-03-20 11:06:40',
            status: 'in_progress',
            error_code: null,
            media_total: 24,
            media_upload_num: 10,
            create_time: '2026-03-20 08:45:00',
            airline: { name: '园区安防路线' },
            equipment: { nickname: '机场B-01' },
            admin: { nickname: '运维员' },
        },
        {
            id: 3,
            name: 'C区河道测绘复飞',
            project_id: 3,
            equipment_id: 3,
            airline_id: 5,
            task_type: '2',
            execute_time: '2026-03-19 15:00:00',
            end_time: '2026-03-19 15:21:20',
            status: 'ok',
            error_code: null,
            media_total: 0,
            media_upload_num: 0,
            create_time: '2026-03-18 16:10:00',
            airline: { name: '河道断面测绘' },
            equipment: { nickname: '机场C-01' },
            admin: { nickname: '系统管理员' },
        },
        {
            id: 4,
            name: 'A区电塔复检（失败）',
            project_id: 1,
            equipment_id: 1,
            airline_id: 3,
            task_type: '1',
            execute_time: '2026-03-20 09:15:00',
            end_time: '2026-03-20 09:18:02',
            status: 'failed',
            error_code: 314001,
            media_total: 12,
            media_upload_num: 0,
            create_time: '2026-03-19 22:00:00',
            airline: { name: '电塔分段复检' },
            equipment: { nickname: '机场A-01' },
            admin: { nickname: '运维员' },
        },
        {
            id: 5,
            name: 'B区夜巡待命',
            project_id: 2,
            equipment_id: 2,
            airline_id: 4,
            task_type: '1',
            execute_time: '2026-03-21 20:00:00',
            end_time: '',
            status: 'sent',
            error_code: null,
            media_total: 0,
            media_upload_num: 0,
            create_time: '2026-03-21 09:00:00',
            airline: { name: '园区夜巡路线' },
            equipment: { nickname: '机场B-01' },
            admin: { nickname: '系统管理员' },
        },
        {
            id: 6,
            name: 'A区支线特巡',
            project_id: 1,
            equipment_id: 1,
            airline_id: 1,
            task_type: '0',
            execute_time: '2026-03-18 14:30:00',
            end_time: '2026-03-18 14:52:11',
            status: 'partially_done',
            error_code: 314010,
            media_total: 36,
            media_upload_num: 36,
            create_time: '2026-03-17 11:25:00',
            airline: { name: '电力主线巡检' },
            equipment: { nickname: '机场A-01' },
            admin: { nickname: '运维员' },
        },
        {
            id: 7,
            name: 'C区测绘暂停任务',
            project_id: 3,
            equipment_id: 3,
            airline_id: 5,
            task_type: '1',
            execute_time: '2026-03-17 08:40:00',
            end_time: '2026-03-17 09:05:00',
            status: 'paused',
            error_code: null,
            media_total: 18,
            media_upload_num: 6,
            create_time: '2026-03-16 20:15:00',
            airline: { name: '河道断面测绘' },
            equipment: { nickname: '机场C-01' },
            admin: { nickname: '系统管理员' },
        },
        {
            id: 8,
            name: '跨区联飞（已拒绝）',
            project_id: 2,
            equipment_id: 2,
            airline_id: 2,
            task_type: '2',
            execute_time: '2026-03-16 16:00:00',
            end_time: '2026-03-16 16:00:01',
            status: 'rejected',
            error_code: 314003,
            media_total: 0,
            media_upload_num: 0,
            create_time: '2026-03-15 14:40:00',
            airline: { name: '园区安防路线' },
            equipment: { nickname: '机场B-01' },
            admin: { nickname: '运维员' },
        },
    ]

    const flightRecords = [
        {
            id: 1,
            task_id: 3,
            project_id: 3,
            equipment_id: 3,
            airline_id: 5,
            duration: 1280,
            distance: 5432,
            max_altitude: 118,
            status: 'success',
            create_time: '2026-03-19 15:25:00',
            task_name: 'C区河道测绘复飞',
            equipment_nickname: '机场C-01',
        },
        {
            id: 2,
            task_id: 2,
            project_id: 2,
            equipment_id: 2,
            airline_id: 2,
            duration: 420,
            distance: 1200,
            max_altitude: 95,
            status: 'running',
            create_time: '2026-03-20 11:08:00',
            task_name: 'B区安防例行巡检',
            equipment_nickname: '机场B-01',
        },
        {
            id: 3,
            task_id: 1,
            project_id: 1,
            equipment_id: 1,
            airline_id: 1,
            duration: 1318,
            distance: 4980,
            max_altitude: 132,
            status: 'success',
            create_time: '2026-03-20 10:22:00',
            task_name: 'A区上午电力巡检',
            equipment_nickname: '机场A-01',
        },
        {
            id: 4,
            task_id: 4,
            project_id: 1,
            equipment_id: 1,
            airline_id: 3,
            duration: 182,
            distance: 210,
            max_altitude: 88,
            status: 'failed',
            create_time: '2026-03-20 09:18:30',
            task_name: 'A区电塔复检（失败）',
            equipment_nickname: '机场A-01',
        },
        {
            id: 5,
            task_id: 6,
            project_id: 1,
            equipment_id: 1,
            airline_id: 1,
            duration: 1331,
            distance: 4100,
            max_altitude: 125,
            status: 'partial',
            create_time: '2026-03-18 14:53:00',
            task_name: 'A区支线特巡',
            equipment_nickname: '机场A-01',
        },
    ]

    const admins = [
        ...((nzadminRows as readonly any[]).map((a) => ({ ...a, group_arr: [1] })) ?? []),
        { id: 2, username: 'ops', nickname: '运维员', avatar: '', email: 'ops@example.com', mobile: '18800001111', status: 'enable', group_arr: [2] },
    ]

    const adminGroups = (nzadminGroupRows as readonly any[]).map((g) => ({ ...g }))
    const adminRules = (nzadminRuleRows as readonly any[]).map((r) => ({ ...r }))
    const adminLogs = [
        { id: 1, admin_id: 1, title: '登录系统', url: '/admin/login', ip: '127.0.0.1', create_time: Date.now() / 1000 },
        { id: 2, admin_id: 1, title: '查看设备列表', url: '/admin/equipment/device', ip: '127.0.0.1', create_time: Date.now() / 1000 },
        { id: 3, admin_id: 2, title: '编辑任务', url: '/admin/flighttask', ip: '127.0.0.1', create_time: Date.now() / 1000 },
    ]

    const applySearch = (list: any[]) => {
        if (!params?.search || !Array.isArray(params.search)) return list
        return list.filter((item) => {
            return params.search.every((s: any) => {
                const field = s.field
                const val = s.val
                const op = (s.operator || '=').toUpperCase()
                const actual = item?.[field]
                if (op === '=' || op === 'EQ') return actual == val
                if (op === 'LIKE') return String(actual ?? '').includes(String(val ?? ''))
                return true
            })
        })
    }

    /** 与 BuildAdmin index 一致：按 query 的 page、limit 切片，total 为过滤后总数 */
    const paginateList = (list: any[]) => {
        const total = list.length
        let page = Number(params.page)
        if (!Number.isFinite(page) || page < 1) page = 1
        let limit = Number(params.limit)
        if (!Number.isFinite(limit) || limit < 1) limit = 10
        const start = (page - 1) * limit
        return { list: list.slice(start, start + limit), total }
    }

    // 后台初始化：动态路由/菜单
    if (lowerUrl === '/admin/index/index') {
        return apiOk({
            siteConfig: mockSiteConfig(),
            terminal: {
                npmPackageManager: 'pnpm',
                phpDevelopmentServer: false,
            },
            adminInfo: mockAdminInfo(),
            menus: buildAdminMenus(),
        })
    }

    // 后台登录 GET：返回是否需要验证码
    if (lowerUrl === '/admin/index/login' && method === 'get') {
        return apiOk({
            captcha: false,
        })
    }

    // 后台登录 POST：返回 userInfo（让 login.vue 能跑通）
    if (lowerUrl === '/admin/index/login' && method === 'post') {
        return apiOk({
            userInfo: {
                ...mockAdminInfo(),
                token: 'mock-token',
                refresh_token: 'mock-refresh-token',
            },
        })
    }

    // 常用公共接口（captcha 等）兜底
    if (lowerUrl.includes('/api/common/captcha') || lowerUrl.includes('/api/common/clickcaptcha') || lowerUrl.includes('/api/common/checkclickcaptcha')) {
        return apiOk({ captcha: false })
    }

    if (lowerUrl === '/api/common/refreshtoken') {
        return apiOk({ type: 'admin-refresh', token: 'mock-token' })
    }

    if (lowerUrl === '/api/agora/batchtoken') {
        return apiOk({
            cabin: { token: 'mock-cabin-token' },
            drone: { token: 'mock-drone-token' },
        })
    }

    // 媒体库配置（routine.Config/index）
    if (lowerUrl === '/admin/routine.config/index' && method === 'get') {
        const uploadItems = (nzconfigRows as readonly any[])
            .filter((r) => r.group === 'upload')
            .map((r) => ({ name: r.name, value: r.value }))

        return apiOk({
            list: {
                upload: {
                    list: uploadItems,
                },
            },
        })
    }

    if (lowerUrl === '/admin/dashboard/osd/index' && method === 'get') {
        return apiOk({
            total_airline: airlines.length,
            total_flight_distance: '6.63km',
            total_flight_sorties: flightRecords.length,
            total_flight_time: '0h 28m',
        })
    }

    // fly.sql 全量数据出口
    if (lowerUrl === '/admin/mock/flysql/meta' && method === 'get') {
        return apiOk({
            list: (flySqlMockMeta as readonly any[]).map((m) => ({ ...m })),
            total: (flySqlMockMeta as readonly any[]).length,
        })
    }
    if (lowerUrl === '/admin/mock/flysql/table' && method === 'get') {
        const table = (params?.table ?? '').toString()
        const list = getFlySqlRowsByTable(table)
        return apiOk({
            table,
            list,
            total: list.length,
        })
    }

    if (lowerUrl === '/admin/project/index' && method === 'get') return apiTableOk(applySearch(projects), applySearch(projects).length)
    if (lowerUrl === '/admin/equipment/index' && method === 'get') {
        const projectMap = new Map(projects.map((p) => [p.id, p]))
        const list = applySearch(
            equipments.map((e) => ({
                ...e,
                project: projectMap.get(Number(e.project_id)) || null,
            }))
        )
        return apiTableOk(list, list.length)
    }
    if (lowerUrl === '/admin/airline.floder/index' && method === 'get') return apiTableOk(applySearch(airlineFolders), applySearch(airlineFolders).length)
    if (lowerUrl === '/admin/airline/index' && method === 'get') return apiTableOk(applySearch(airlines), applySearch(airlines).length)
    if (lowerUrl === '/admin/flighttask/index' && method === 'get') return apiTableOk(applySearch(flightTasks), applySearch(flightTasks).length)
    if (lowerUrl === '/admin/flightrecord/index' && method === 'get') return apiTableOk(applySearch(flightRecords), applySearch(flightRecords).length)

    if (lowerUrl === '/admin/auth.admin/index' && method === 'get') return apiTableOk(applySearch(admins), applySearch(admins).length)
    if (lowerUrl === '/admin/auth.group/index' && method === 'get') {
        const list = applySearch(adminGroups)
        const currentAdminGroupIds = (nzadminGroupAccessRows as readonly any[])
            .filter((a) => Number(a.uid) === MOCK_UID)
            .map((a) => Number(a.group_id))
            .filter((id) => Number.isFinite(id))
        return apiOk({
            list,
            total: list.length,
            remark: '',
            // BuildAdmin 在 auth/group 页面会直接读取 data.group 控制按钮显示
            group: currentAdminGroupIds,
        })
    }
    if (lowerUrl === '/admin/auth.rule/index' && method === 'get') {
        const filtered = applySearch(adminRules)
        const { list, total } = paginateList(filtered)
        return apiTableOk(list, total)
    }
    if (lowerUrl === '/admin/auth.adminlog/index' && method === 'get') return apiTableOk(applySearch(adminLogs), applySearch(adminLogs).length)

    if (lowerUrl === '/admin/equipment/aircraft/index' && method === 'get') {
        const list = (nzequipmentAircraftRows as readonly any[]).map((i) => ({ ...i }))
        return apiTableOk(list, list.length)
    }

    if (lowerUrl === '/admin/equipment/getaircraftlist') {
        const list = (nzequipmentAircraftRows as readonly any[]).map((i) => ({ ...i }))
        return apiOk({ list })
    }

    if (lowerUrl === '/admin/algorithmbox/index' && method === 'get') {
        const list = getFlySqlRowsByTable('nz_algorithmbox')
        return apiTableOk(list, list.length)
    }
    if (lowerUrl === '/admin/valgorithmbox/index' && method === 'get') {
        const list = getFlySqlRowsByTable('nz_valgorithmbox')
        return apiTableOk(list, list.length)
    }
    if (lowerUrl === '/admin/appcenter/index' && method === 'get') {
        const list = getFlySqlRowsByTable('nz_appcenter')
        return apiTableOk(list, list.length)
    }
    if (lowerUrl === '/admin/security.sensitivedata/index' && method === 'get') {
        const list = getFlySqlRowsByTable('nz_security_sensitive_data')
        return apiTableOk(list, list.length)
    }
    if (lowerUrl === '/admin/security.sensitivedatalog/index' && method === 'get') {
        const list = getFlySqlRowsByTable('nz_security_sensitive_data_log')
        return apiTableOk(list, list.length)
    }
    if (lowerUrl === '/admin/security.datarecycle/index' && method === 'get') {
        const list = getFlySqlRowsByTable('nz_security_data_recycle')
        return apiTableOk(list, list.length)
    }
    if (lowerUrl === '/admin/security.datarecyclelog/index' && method === 'get') {
        const list = getFlySqlRowsByTable('nz_security_data_recycle')
        return apiTableOk(list, list.length)
    }
    if (lowerUrl === '/admin/user.user/index' && method === 'get') {
        const list = getFlySqlRowsByTable('nz_user')
        return apiTableOk(list, list.length)
    }
    if (lowerUrl === '/admin/user.group/index' && method === 'get') {
        const list = getFlySqlRowsByTable('nz_user_group')
        return apiOk({ list, total: list.length, group: [] })
    }
    if (lowerUrl === '/admin/user.rule/index' && method === 'get') {
        const list = getFlySqlRowsByTable('nz_user_rule')
        return apiTableOk(list, list.length)
    }

    if (lowerUrl === '/admin/flighttask/export') {
        return apiOk({ url: '', message: 'mock export success', list: flightTasks })
    }

    if (lowerUrl.endsWith('/edit') && method === 'get') {
        const id = Number(params?.id || params?.ID || 0)
        if (lowerUrl.startsWith('/admin/project/')) return apiOk({ row: projects.find((x) => x.id === id) || {} })
        if (lowerUrl.startsWith('/admin/equipment/')) return apiOk({ row: equipments.find((x) => x.id === id) || {} })
        if (lowerUrl.startsWith('/admin/airline/')) return apiOk({ row: airlines.find((x) => x.id === id) || {} })
        if (lowerUrl.startsWith('/admin/flighttask/')) return apiOk({ row: flightTasks.find((x) => x.id === id) || {} })
    }

    // 通用 baTable：index/edit/add/del 等
    const isGetIndex = method === 'get' && url.endsWith('/index')
    if (isGetIndex) return apiTableOk([], 0, '')

    const isEdit = method === 'get' && url.endsWith('/edit')
    if (isEdit) return apiOk({ row: {} })

    const isAdd = method === 'post' && (url.endsWith('/add') || url.endsWith('/edit'))
    if (isAdd) return apiOk({})

    const isDel = method === 'post' && (url.includes('/del') || url.includes('/delete') || url.endsWith('/del'))
    if (isDel) return apiOk({})

    // 兜底：返回空对象
    return apiOk({})
}

