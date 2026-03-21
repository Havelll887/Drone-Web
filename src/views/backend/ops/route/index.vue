<template>
    <div class="equipment-box ops-route ba-main-box">
        <!-- 自定义主要标签页切换（本模块独立入口，与任务管理互不合并） -->
        <div class="tabs-section">
            <div class="custom-tabs">
                <div class="custom-tabs-nav">
                    <div class="custom-tab-item active">巡航路线</div>
                </div>
            </div>
        </div>

        <div class="tab-content">
            <el-alert class="ba-table-alert" v-if="baTable.table.remark" :title="baTable.table.remark" type="info" show-icon />
            <!-- 自定义按钮请使用插槽，甚至公共搜索也可以使用具名插槽渲染，参见文档 -->
            <TableSift
                :buttons="['search', 'daterange', 'add']"
                quick-search-placeholder="航线编号 / 名称搜索"
                btn-text="新建航线"
                search-key="name"
            />
            <Table ref="tableRef">
                <template #index>
                    <el-table-column label="序号" width="65" align="center">
                        <template #default="scope">
                            <div>{{ scope.$index + 1 }}</div>
                        </template>
                    </el-table-column>
                </template>
                <template #status>
                    <el-table-column label="状态" width="88" align="center">
                        <template #default="{ row }">
                            <el-tag :type="statusTagType(row.status)" size="small">{{ row.status }}</el-tag>
                        </template>
                    </el-table-column>
                </template>
                <template #ops>
                    <el-table-column label="操作" width="180" align="center" fixed="right">
                        <template #default>
                            <el-button link type="primary" size="small">预览</el-button>
                            <el-button link type="primary" size="small">编辑</el-button>
                            <el-button link type="danger" size="small">删除</el-button>
                        </template>
                    </el-table-column>
                </template>
            </Table>
        </div>
    </div>
</template>

<script setup lang="ts">
import { onMounted, provide, useTemplateRef } from 'vue'
import Table from '/@/components/table/index2.vue'
import TableSift from '/@/components/tableSift/index.vue'
import baTableClass from '/@/utils/baTable'

type RouteStatus = '启用' | '停用' | '草稿'

interface CruiseRouteRow extends TableRow {
    id: number
    code: string
    name: string
    region: string
    waypointCount: number
    distanceKm: string
    altitudeM: number
    status: RouteStatus
    updatedAt: string
}

const regions = ['广州市黄埔区', '深圳市南山区', '东莞市松山湖', '佛山市顺德区', '成都市双流区', '重庆市两江新区']

const namePrefixes = ['园区周界巡航', '河道水质巡查', '高压廊道巡检', '高架路况测绘', '林地火情预设', '港区安防巡逻']

const statuses: RouteStatus[] = ['启用', '停用', '草稿']

function pad(n: number) {
    return n.toString().padStart(2, '0')
}

const demoRows: CruiseRouteRow[] = Array.from({ length: 20 }, (_, i) => {
    const wp = 8 + (i % 15) * 2
    const dist = (2.3 + i * 0.85 + (i % 3) * 0.2).toFixed(1)
    const alt = 80 + (i % 7) * 15
    const day = 5 + (i % 20)
    const hour = 9 + (i % 8)
    const min = (i * 11) % 60
    return {
        id: i + 1,
        code: `RT-2025${pad((i % 89) + 10)}`,
        name: `${namePrefixes[i % namePrefixes.length]} #${i + 1}`,
        region: regions[i % regions.length],
        waypointCount: wp,
        distanceKm: dist,
        altitudeM: alt,
        status: statuses[i % statuses.length],
        updatedAt: `2025-03-${pad(day)} ${pad(hour)}:${pad(min)}:00`,
    }
})

function applyRouteSearch(rows: CruiseRouteRow[], search: comSearchData[] | undefined) {
    let list = rows
    for (const item of search ?? []) {
        if (item.field === 'name' && item.val) {
            const k = String(item.val).trim()
            if (k) {
                list = list.filter((r) => r.code.includes(k) || r.name.includes(k) || r.region.includes(k))
            }
        }
        if (item.field === 'create_time' && item.val) {
            const parts = String(item.val).split(',')
            if (parts.length >= 2) {
                const start = parts[0].trim().slice(0, 19)
                const end = parts[1].trim().slice(0, 19)
                list = list.filter((r) => r.updatedAt >= start && r.updatedAt <= end)
            }
        }
    }
    return list
}

const routeTableApi = {
    index(filter: BaTable['filter']) {
        return Promise.resolve().then(() => {
            const list = applyRouteSearch(demoRows, filter?.search)
            const page = Number(filter?.page) || 1
            const limit = Number(filter?.limit) || 10
            const total = list.length
            const start = (page - 1) * limit
            const pageList = list.slice(start, start + limit)
            return {
                data: {
                    list: pageList as TableRow[],
                    total,
                    remark: null as string | null,
                },
            }
        })
    },
}

const baTable = new baTableClass(routeTableApi as any, {
    pk: 'id',
    acceptQuery: false,
    dblClickNotEditColumn: ['all'],
    filter: {
        page: 1,
        limit: 10,
        search: [],
    },
    column: [
        { render: 'slot', slotName: 'index' },
        {
            label: '航线编号',
            prop: 'code',
            align: 'left',
            operator: false,
            sortable: false,
            minWidth: 120,
            showOverflowTooltip: true,
        },
        {
            label: '航线名称',
            prop: 'name',
            align: 'left',
            operatorPlaceholder: '模糊查询',
            operator: 'LIKE',
            sortable: false,
            minWidth: 150,
            showOverflowTooltip: true,
        },
        {
            label: '所属区域',
            prop: 'region',
            align: 'left',
            operator: false,
            sortable: false,
            minWidth: 120,
            showOverflowTooltip: true,
        },
        {
            label: '航点数',
            prop: 'waypointCount',
            align: 'center',
            operator: false,
            sortable: false,
            width: 88,
        },
        {
            label: '航程(km)',
            prop: 'distanceKm',
            align: 'right',
            operator: false,
            sortable: false,
            width: 100,
        },
        {
            label: '相对高度(m)',
            prop: 'altitudeM',
            align: 'right',
            operator: false,
            sortable: false,
            width: 110,
        },
        { label: '状态', render: 'slot', slotName: 'status', operator: false },
        {
            label: '最近更新',
            prop: 'updatedAt',
            align: 'left',
            operator: false,
            sortable: false,
            minWidth: 160,
        },
        {
            label: '创建时间',
            prop: 'create_time',
            align: 'left',
            render: 'datetime',
            operator: 'RANGE',
            sortable: false,
            show: false,
            timeFormat: 'yyyy-mm-dd hh:MM:ss',
        },
        { label: '操作', render: 'slot', slotName: 'ops', operator: false },
    ],
})

provide('baTable', baTable)

const tableRef = useTemplateRef('tableRef')

function statusTagType(s: RouteStatus): 'success' | 'info' | 'warning' {
    if (s === '启用') return 'success'
    if (s === '停用') return 'info'
    return 'warning'
}

onMounted(() => {
    baTable.table.ref = tableRef.value
    baTable.mount()
    baTable.getData()
})
</script>

<style scoped lang="scss">
.equipment-box {
    background-color: #ffffff;
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
}

.tabs-section {
    padding: 16px 16px;
    border-bottom: 1px solid #00000026;
}

.custom-tabs {
    width: 100%;
}

.custom-tabs-nav {
    display: flex;
    gap: 24px;
    height: 24px;
}

.custom-tab-item {
    font-size: 16px;
    color: #00000099;
    cursor: default;
    display: flex;
    align-items: flex-end;
}

.custom-tab-item.active {
    color: #000000;
    font-size: 24px;
    font-weight: bold;
}

.tab-content {
    width: 100%;
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
}

.tab-content > .ba-table-alert,
.tab-content > :deep(.toolbar) {
    flex-shrink: 0;
}

.ops-route {
    display: flex;
    flex-direction: column;
}

@media screen and (max-width: 768px) {
    .tabs-section {
        padding: 0 16px;
    }

    .custom-tabs-nav {
        gap: 16px;
    }

    .custom-tab-item.active {
        font-size: 18px;
    }
}
</style>
