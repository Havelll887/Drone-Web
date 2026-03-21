<template>
    <div class="ops-home ba-main-box">
        <div class="ops-home__head">
            <h1 class="ops-home__title">工作台</h1>
            <p class="ops-home__date">{{ todayLabel }}</p>
        </div>

        <div class="metric-grid">
            <el-card v-for="item in metricCards" :key="item.label" class="metric-card" shadow="hover">
                <div class="metric-label">{{ item.label }}</div>
                <div class="metric-main">
                    <span class="metric-value">{{ item.value }}</span>
                    <span class="metric-icon" :class="item.iconClass">{{ item.icon }}</span>
                </div>
                <div class="metric-sub">{{ item.subText }}</div>
            </el-card>
        </div>

        <!-- <el-card class="quick-card" shadow="hover">
            <template #header>快捷操作</template>
            <div class="quick-actions">
                <el-button type="primary">+ 创建新任务</el-button>
                <el-button>查看待审批任务</el-button>
            </div>
        </el-card> -->

        <div class="chart-grid">
            <el-card class="chart-card" shadow="hover">
                <template #header>近7天飞行架次趋势</template>
                <div ref="lineChartRef" class="chart-echart" />
            </el-card>
            <el-card class="chart-card" shadow="hover">
                <template #header>任务完成率</template>
                <div ref="pieChartRef" class="chart-echart" />
            </el-card>
        </div>

        <el-card class="chart-card chart-card--wide" shadow="hover">
            <template #header>按区域任务数量分布</template>
            <div ref="barChartRef" class="chart-echart chart-echart-wide" />
        </el-card>
    </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import * as echarts from 'echarts'
import type { ECharts } from 'echarts'

const todayLabel = new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
}).format(new Date())

const metricCards = [
    { label: '设备总数', value: '8', subText: '在线 6 台', icon: '✈', iconClass: 'blue' },
    { label: '今日任务', value: '4', subText: '进行中 3 个', icon: '∿', iconClass: 'green' },
    { label: '飞行里程', value: '1256.8', subText: '公里', icon: '◎', iconClass: 'purple' },
    { label: '巡检面积', value: '4582.3', subText: '亩', icon: '◔', iconClass: 'yellow' },
]

const lineChartRef = ref<HTMLDivElement | null>(null)
const pieChartRef = ref<HTMLDivElement | null>(null)
const barChartRef = ref<HTMLDivElement | null>(null)
const chartInstances: ECharts[] = []

function createLineChart(): void {
    if (!lineChartRef.value) return
    const chart = echarts.init(lineChartRef.value)
    chart.setOption({
        grid: { top: 20, right: 18, bottom: 34, left: 38 },
        tooltip: { trigger: 'axis' },
        xAxis: {
            type: 'category',
            boundaryGap: false,
            axisLine: { lineStyle: { color: '#d1d5db' } },
            axisTick: { show: false },
            data: ['03-12', '03-13', '03-14', '03-15', '03-16', '03-17', '03-18'],
        },
        yAxis: {
            type: 'value',
            min: 0,
            max: 24,
            splitNumber: 4,
            axisLine: { show: false },
            splitLine: { lineStyle: { color: '#e5e7eb', type: 'dashed' } },
        },
        series: [
            {
                name: '飞行架次',
                type: 'line',
                smooth: true,
                symbol: 'circle',
                symbolSize: 7,
                lineStyle: { width: 3, color: '#3b82f6' },
                itemStyle: { color: '#3b82f6' },
                areaStyle: {
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        { offset: 0, color: 'rgba(59,130,246,0.22)' },
                        { offset: 1, color: 'rgba(59,130,246,0.02)' },
                    ]),
                },
                data: [12, 15, 8, 18, 14, 20, 16],
            },
        ],
    })
    chartInstances.push(chart)
}

function createPieChart(): void {
    if (!pieChartRef.value) return
    const chart = echarts.init(pieChartRef.value)
    chart.setOption({
        tooltip: { trigger: 'item' },
        legend: {
            orient: 'vertical',
            right: 6,
            top: 'middle',
            itemWidth: 10,
            itemHeight: 10,
            textStyle: { fontSize: 14 },
            formatter: (name: string) => {
                const map: Record<string, string> = {
                    已完成: '已完成: 85%',
                    失败: '失败: 5%',
                    进行中: '进行中: 10%',
                }
                return map[name] || name
            },
        },
        color: ['#10b981', '#ef4444', '#3b82f6'],
        series: [
            {
                type: 'pie',
                radius: ['0%', '75%'],
                center: ['34%', '52%'],
                label: { show: false },
                labelLine: { show: false },
                data: [
                    { value: 85, name: '已完成' },
                    { value: 5, name: '失败' },
                    { value: 10, name: '进行中' },
                ],
            },
        ],
    })
    chartInstances.push(chart)
}

function createBarChart(): void {
    if (!barChartRef.value) return
    const chart = echarts.init(barChartRef.value)
    chart.setOption({
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        grid: { top: 24, right: 12, bottom: 32, left: 38 },
        xAxis: {
            type: 'category',
            axisTick: { show: false },
            data: ['广州市', '深圳市', '东莞市', '佛山市'],
        },
        yAxis: {
            type: 'value',
            min: 0,
            max: 36,
            interval: 9,
            splitLine: { lineStyle: { color: '#e5e7eb', type: 'dashed' } },
        },
        series: [
            {
                name: '任务数量',
                type: 'bar',
                barWidth: 58,
                itemStyle: { color: '#10b981', borderRadius: [8, 8, 0, 0] },
                data: [36, 28, 18, 19],
            },
        ],
    })
    chartInstances.push(chart)
}

function resizeCharts(): void {
    chartInstances.forEach((c) => c.resize())
}

onMounted(() => {
    createLineChart()
    createPieChart()
    createBarChart()
    window.addEventListener('resize', resizeCharts)
})

onBeforeUnmount(() => {
    window.removeEventListener('resize', resizeCharts)
    chartInstances.forEach((c) => c.dispose())
    chartInstances.length = 0
})
</script>

<style scoped lang="scss">
.ops-home {
    padding-bottom: 24px;
}

.ops-home__head {
    margin-bottom: 16px;
}

.ops-home__title {
    margin: 0 0 6px;
    font-size: 20px;
    font-weight: 600;
    color: var(--el-text-color-primary);
}

.ops-home__date {
    margin: 0;
    font-size: 14px;
    color: var(--el-text-color-secondary);
}

.metric-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 16px;
    margin-bottom: 16px;
}

.metric-card {
    .metric-label {
        color: #6b7280;
        font-size: 14px;
    }

    .metric-main {
        margin-top: 6px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
    }

    .metric-value {
        color: #111827;
        font-size: 40px;
        line-height: 1;
        font-weight: 700;
    }

    .metric-sub {
        margin-top: 8px;
        color: #10b981;
        font-size: 13px;
    }

    .metric-icon {
        width: 42px;
        height: 42px;
        border-radius: 50%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
        font-weight: 700;
    }

    .metric-icon.blue {
        background: #e8f3ff;
        color: #2563eb;
    }

    .metric-icon.green {
        background: #e8faef;
        color: #16a34a;
    }

    .metric-icon.purple {
        background: #f3e8ff;
        color: #9333ea;
    }

    .metric-icon.yellow {
        background: #fef9c3;
        color: #ca8a04;
    }
}

.quick-card {
    margin-bottom: 16px;
}

.quick-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
}

.chart-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 16px;
    margin-bottom: 16px;
}

.chart-card {
    min-height: 300px;
}

.chart-card--wide {
    min-height: 320px;
}

.chart-echart {
    width: 100%;
    height: 260px;
}

.chart-echart-wide {
    height: 280px;
}

@media (max-width: 1280px) {
    .metric-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .chart-grid {
        grid-template-columns: 1fr;
    }
}

@media (max-width: 768px) {
    .metric-grid {
        grid-template-columns: 1fr;
    }

    .quick-actions {
        flex-direction: column;
        align-items: stretch;
    }
}
</style>
