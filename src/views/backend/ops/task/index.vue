<template>
    <div class="equipment-box ops-task ba-main-box">
        <!-- 自定义主要标签页切换（本模块独立入口，与巡航路线互不合并） -->
        <div class="tabs-section">
            <div class="custom-tabs">
                <div class="custom-tabs-nav">
                    <div class="custom-tab-item active">任务管理</div>
                </div>
            </div>
        </div>

        <div class="tab-content">
            <el-alert class="ba-table-alert" v-if="baTable.table.remark" :title="baTable.table.remark" type="info" show-icon />
            <!-- 自定义按钮请使用插槽，甚至公共搜索也可以使用具名插槽渲染，参见文档 -->
            <TableSift
                :buttons="['search', 'daterange', 'add']"
                quick-search-placeholder="任务名称 / 编号搜索"
                btn-text="新建任务"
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
                    <el-table-column label="状态" width="100" align="center">
                        <template #default="{ row }">
                            <el-tag :type="statusTagType(row.status)" size="small">{{ row.status }}</el-tag>
                        </template>
                    </el-table-column>
                </template>
                <template #ops>
                    <el-table-column label="操作" width="150" align="center" fixed="right">
                        <template #default>
                            <el-button link type="primary" size="small">详情</el-button>
                            <el-button link type="primary" size="small">编辑</el-button>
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

type TaskStatus = '待执行' | '进行中' | '已完成' | '失败'

interface TaskRow extends TableRow {
    id: number
    code: string
    name: string
    routeName: string
    device: string
    status: TaskStatus
    planTime: string
}

const routes = ['园区安防A线', '河道巡检北段', '电力廊道L2', '高架测绘环线', '林地火情巡查']
const devices = ['机场A-01', '机场B-01', '机场C-02', 'M300-机库3', 'Dock2-城南']
const statuses: TaskStatus[] = ['待执行', '进行中', '已完成', '失败']

function pad(n: number) {
    return n.toString().padStart(2, '0')
}

const demoRows: TaskRow[] = Array.from({ length: 20 }, (_, i) => {
    const day = 10 + (i % 12)
    const hour = 8 + (i % 8)
    const status = statuses[i % statuses.length]
    return {
        id: i + 1,
        code: `TSK-2025${pad((i % 99) + 1)}`,
        name: `自动巡检任务 #${i + 1}`,
        routeName: routes[i % routes.length],
        device: devices[i % devices.length],
        status,
        planTime: `2025-03-${pad(day)} ${pad(hour)}:${pad((i * 7) % 60)}:00`,
    }
})

function applyTaskSearch(rows: TaskRow[], search: comSearchData[] | undefined) {
    let list = rows
    for (const item of search ?? []) {
        if (item.field === 'name' && item.val) {
            const k = String(item.val).trim()
            if (k) {
                list = list.filter((r) => r.name.includes(k) || r.code.includes(k))
            }
        }
        if (item.field === 'create_time' && item.val) {
            const parts = String(item.val).split(',')
            if (parts.length >= 2) {
                const start = parts[0].trim().slice(0, 19)
                const end = parts[1].trim().slice(0, 19)
                list = list.filter((r) => r.planTime >= start && r.planTime <= end)
            }
        }
    }
    return list
}

const taskTableApi = {
    index(filter: BaTable['filter']) {
        return Promise.resolve().then(() => {
            const list = applyTaskSearch(demoRows, filter?.search)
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

const baTable = new baTableClass(taskTableApi as any, {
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
            label: '任务编号',
            prop: 'code',
            align: 'left',
            operator: false,
            sortable: false,
            minWidth: 120,
            showOverflowTooltip: true,
        },
        {
            label: '任务名称',
            prop: 'name',
            align: 'left',
            operatorPlaceholder: '模糊查询',
            operator: 'LIKE',
            sortable: false,
            minWidth: 140,
            showOverflowTooltip: true,
        },
        {
            label: '关联航线',
            prop: 'routeName',
            align: 'left',
            operator: false,
            sortable: false,
            minWidth: 120,
            showOverflowTooltip: true,
        },
        {
            label: '执行设备',
            prop: 'device',
            align: 'left',
            operator: false,
            sortable: false,
            minWidth: 110,
            showOverflowTooltip: true,
        },
        { label: '状态', render: 'slot', slotName: 'status', operator: false },
        {
            label: '计划时间',
            prop: 'planTime',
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

function statusTagType(s: TaskStatus): 'info' | 'warning' | 'success' | 'danger' {
    if (s === '进行中') return 'warning'
    if (s === '已完成') return 'success'
    if (s === '失败') return 'danger'
    return 'info'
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

.ops-task {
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
