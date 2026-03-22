<template>
    <div class="gismap-page">
        <header class="gismap-header">
            <div class="gismap-header__brand">
                <el-icon class="gismap-header__logo" :size="28"><Promotion /></el-icon>
                <span class="gismap-header__title">无人机综合管理平台</span>
            </div>
            <div class="gismap-header__meta">
                <span class="gismap-header__clock">{{ clockText }}</span>
                <div class="gismap-header__user">
                    <el-avatar :size="36" :src="adminInfo.avatar || undefined" class="gismap-header__avatar">
                        <el-icon><UserFilled /></el-icon>
                    </el-avatar>
                    <span class="gismap-header__username">{{ adminInfo.username || 'admin' }}</span>
                </div>
            </div>
        </header>

        <div class="gismap-body">
            <aside class="gismap-sidebar" :class="{ 'is-collapsed': sidebarCollapsed }">
                <div class="gismap-panel">
                    <div class="gismap-panel__head" @click="sidebarCollapsed = !sidebarCollapsed">
                        <span>无人机概览</span>
                        <el-icon class="gismap-panel__collapse" :class="{ 'is-flip': sidebarCollapsed }"><DArrowLeft /></el-icon>
                    </div>
                    <div v-show="!sidebarCollapsed" class="gismap-panel__body">
                        <div class="gismap-stat-row">
                            <div class="gismap-stat gismap-stat--ok">
                                <div class="gismap-stat__label">在线无人机</div>
                                <div class="gismap-stat__value">{{ uavOnlineCount }}</div>
                            </div>
                            <div class="gismap-stat gismap-stat--muted">
                                <div class="gismap-stat__label">离线无人机</div>
                                <div class="gismap-stat__value">{{ uavOfflineCount }}</div>
                            </div>
                        </div>
                        <div class="gismap-stat gismap-stat--wide gismap-stat--mission">
                            <div class="gismap-stat__label">执行任务中</div>
                            <div class="gismap-stat__value">{{ uavMissionCount }}</div>
                        </div>

                        <div class="gismap-airport-block">
                            <div class="gismap-airport-block__title">
                                <img src="/img/mapicon/jicang-icon.png" alt="" class="gismap-airport-block__icon" />
                                机场监控
                            </div>
                            <div class="gismap-airport-block__row">
                                <div class="gismap-airport-block__card">
                                    <span class="gismap-airport-block__name">机场在线</span>
                                    <span class="gismap-airport-block__num">{{ airportOnlineCount }}</span>
                                </div>
                                <div class="gismap-airport-block__card">
                                    <span class="gismap-airport-block__name">执行中</span>
                                    <span class="gismap-airport-block__num">{{ airportExecutingCount }}</span>
                                </div>
                                <div class="gismap-airport-block__card">
                                    <span class="gismap-airport-block__name">空闲中</span>
                                    <span class="gismap-airport-block__num">{{ airportIdleCount }}</span>
                                </div>
                            </div>
                        </div>

                        <div class="gismap-tabs">
                            <button
                                v-for="tab in uavTabs"
                                :key="tab.key"
                                type="button"
                                class="gismap-tab"
                                :class="{ 'is-active': uavFilter === tab.key }"
                                @click="uavFilter = tab.key"
                            >
                                {{ tab.label }}
                            </button>
                        </div>

                        <el-scrollbar class="gismap-uav-scroll" max-height="calc(100vh - 420px)">
                            <div v-for="u in filteredUavs" :key="u.id" class="gismap-uav-card" @click="flyToUav(u)">
                                <span class="gismap-uav-card__dot" :class="`is-${u.status}`" />
                                <div class="gismap-uav-card__main">
                                    <div class="gismap-uav-card__id">{{ u.id }}</div>
                                    <div class="gismap-uav-card__sub">{{ u.modelName }} · v{{ u.firmware }}</div>
                                </div>
                                <div class="gismap-uav-card__status">{{ statusLabel(u.status) }}</div>
                                <div class="gismap-uav-card__bat" :class="batteryClass(u.battery)">
                                    <el-icon><Odometer /></el-icon>
                                    {{ u.battery }}%
                                </div>
                            </div>
                        </el-scrollbar>
                        <div class="gismap-more">查看更多 ({{ filteredUavs.length }})</div>
                    </div>
                </div>
            </aside>

            <main class="gismap-map-wrap">
                <Map class="gismap-map" :url="configUrl" :options="mapOptions" map-key="gismap" @onload="onMapLoad" />
                <aside v-if="activeUav" class="gismap-detail">
                    <div class="gismap-detail__head">
                        <div class="gismap-detail__title">无人机详情 - {{ activeUav.id }}</div>
                        <button type="button" class="gismap-detail__close" @click="activeUav = null">×</button>
                    </div>
                    <div class="gismap-detail__section-title">基础信息</div>
                    <div class="gismap-detail__grid gismap-detail__grid--2">
                        <div class="gismap-detail__item">
                            <div class="gismap-detail__label">型号</div>
                            <div class="gismap-detail__value">{{ activeUav.modelName }}</div>
                        </div>
                        <div class="gismap-detail__item">
                            <div class="gismap-detail__label">序列号</div>
                            <div class="gismap-detail__value">{{ serialNumber(activeUav.id) }}</div>
                        </div>
                    </div>
                    <div class="gismap-detail__label">当前状态</div>
                    <div class="gismap-detail__status" :class="`is-${activeUav.status}`">
                        <span class="dot" />
                        {{ detailStatusText(activeUav.status) }}
                    </div>

                    <div class="gismap-detail__section-title">遥测数据</div>
                    <div class="gismap-detail__card">
                        <div class="gismap-detail__row">
                            <span>电池电量</span>
                            <strong>{{ activeUav.battery }}%</strong>
                        </div>
                        <div class="gismap-detail__progress"><span :style="{ width: `${activeUav.battery}%` }" /></div>
                        <div class="gismap-detail__sub">续航约 {{ enduranceMinutes(activeUav) }} 分钟</div>
                    </div>
                    <div class="gismap-detail__grid gismap-detail__grid--2">
                        <div class="gismap-detail__card">
                            <div class="gismap-detail__label">当前位置</div>
                            <div class="gismap-detail__value">{{ activeUav.lng.toFixed(2) }}, {{ activeUav.lat.toFixed(2) }}</div>
                            <!-- <div class="gismap-detail__value"></div> -->
                        </div>
                        <div class="gismap-detail__card">
                            <div class="gismap-detail__label">高度</div>
                            <div class="gismap-detail__value">{{ detailAltitude(activeUav) }}</div>
                            <div class="gismap-detail__sub">米</div>
                        </div>
                        <div class="gismap-detail__card">
                            <div class="gismap-detail__label">速度</div>
                            <div class="gismap-detail__value">{{ detailSpeed(activeUav) }}</div>
                            <div class="gismap-detail__sub">{{ activeUav.status === 'mission' ? 'm/s' : '(悬停)' }}</div>
                        </div>
                        <div class="gismap-detail__card">
                            <div class="gismap-detail__label">信号</div>
                            <div class="gismap-detail__value">{{ detailSignal(activeUav) }}</div>
                            <div class="gismap-detail__sub">%</div>
                        </div>
                    </div>
                    <template v-if="activeUav.status === 'mission'">
                        <div class="gismap-detail__section-title">任务信息</div>
                        <div class="gismap-detail__card">
                            <div class="gismap-detail__label">当前任务</div>
                            <div class="gismap-detail__value">农田测绘 - 蓬溪县石塘镇</div>
                            <div class="gismap-detail__row">
                                <span>任务进度</span>
                                <strong>75%</strong>
                            </div>
                            <div class="gismap-detail__progress"><span style="width: 75%" /></div>
                            <div class="gismap-detail__row gismap-detail__row--muted">
                                <span>已飞行 18 分钟</span>
                                <span>剩余距离 2.3 km</span>
                            </div>
                        </div>
                    </template>
                    <div class="gismap-detail__section-title">实时图传预览</div>
                    <div class="gismap-detail__preview">{{ activeUav.status === 'offline' ? '无信号' : '实时图传预览' }}</div>
                    <div class="gismap-detail__actions">
                        <button type="button">查看轨迹</button>
                        <button type="button" class="is-primary">发送指令</button>
                        <button type="button">历史数据</button>
                    </div>
                </aside>
                <!-- <div class="gismap-legend">
                    <div class="gismap-legend__title">图例</div>
                    <div class="gismap-legend__item"><span class="dot green" /> &lt; 3 架（绿色）</div>
                    <div class="gismap-legend__item"><span class="dot yellow" /> &lt; 8 架（黄色）</div>
                    <div class="gismap-legend__item"><span class="dot red" /> ≥ 8 架（红色）</div>
                </div> -->
                <div class="gismap-map-tools">
                    <button type="button" class="gismap-tool-btn" title="放大" @click="mapZoomIn">
                        <el-icon><Plus /></el-icon>
                    </button>
                    <button type="button" class="gismap-tool-btn" title="缩小" @click="mapZoomOut">
                        <el-icon><Minus /></el-icon>
                    </button>
                    <button type="button" class="gismap-tool-btn" title="初始视角" @click="mapFlyHome">
                        <el-icon><House /></el-icon>
                    </button>
                </div>
            </main>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import * as mars3d from 'mars3d'
import { DArrowLeft, House, Minus, Odometer, Plus, Promotion, UserFilled } from '@element-plus/icons-vue'
import Map from '/@/views/backend/flightSpace/map/index.vue'
import { useAdminInfo } from '/@/stores/adminInfo'
import { buildGisMapAirports, buildGisMapUavs, gisMapHomeCamera, type GisAirport, type GisUav } from '/@/mock/visual/gisMapData'

defineOptions({
    name: 'visual/GisMap',
})

const adminInfo = useAdminInfo()
const configUrl = 'config/mapConfig.json'
const mapOptions = ref({
    scene: {
        center: { ...gisMapHomeCamera },
        globe: {
            baseColor: '#0a1628',
            showGroundAtmosphere: false,
        },
    },
})

const clockText = ref('')
let clockTimer: ReturnType<typeof setInterval> | null = null

const sidebarCollapsed = ref(false)
const uavFilter = ref<'all' | 'online' | 'offline' | 'mission'>('all')

const uavs = ref<GisUav[]>(buildGisMapUavs())
const airports = ref<GisAirport[]>(buildGisMapAirports())

const uavTabs = [
    { key: 'all' as const, label: '全部' },
    { key: 'online' as const, label: '在线' },
    { key: 'offline' as const, label: '离线' },
    { key: 'mission' as const, label: '任务中' },
]

const uavOnlineCount = computed(() => uavs.value.filter((u) => u.status === 'online').length)
const uavOfflineCount = computed(() => uavs.value.filter((u) => u.status === 'offline').length)
const uavMissionCount = computed(() => uavs.value.filter((u) => u.status === 'mission').length)

const airportOnlineCount = computed(() => airports.value.filter((a) => a.online).length)
const airportExecutingCount = computed(() => airports.value.filter((a) => a.online && a.modeCode === 4).length)
const airportIdleCount = computed(() => airportOnlineCount.value - airportExecutingCount.value)

const filteredUavs = computed(() => {
    if (uavFilter.value === 'all') return uavs.value
    return uavs.value.filter((u) => u.status === uavFilter.value)
})

let marsMap: mars3d.Map | null = null
let uavLayer: mars3d.layer.GraphicLayer | null = null
let airportLayer: mars3d.layer.GraphicLayer | null = null
const activeUav = ref<GisUav | null>(uavs.value[0] ?? null)

function statusLabel(s: GisUav['status']) {
    if (s === 'online') return '在线'
    if (s === 'mission') return '任务中'
    return '离线'
}

function batteryClass(p: number) {
    if (p >= 60) return 'is-high'
    if (p >= 20) return 'is-mid'
    return 'is-low'
}

function uavMarkerIcon(u: GisUav) {
    if (u.status === 'mission') return '/img/mapicon/map_drone_blue.png'
    if (u.status === 'online') return '/img/mapicon/map_drone_green.png'
    return '/img/mapicon/map_drone_gray.png'
}

function airportMarkerStyle() {
    return {
        html: `<img class="gismap-ap-icon" src="/img/mapicon/jicang-icon.png" alt="airport" />`,
        horizontalOrigin: mars3d.Cesium.HorizontalOrigin.CENTER,
        verticalOrigin: mars3d.Cesium.VerticalOrigin.BOTTOM,
    }
}

function detailStatusText(s: GisUav['status']) {
    if (s === 'online') return '在线'
    if (s === 'mission') return '执行任务中'
    return '离线'
}

function serialNumber(id: string) {
    return id.replace('UAV-', '') + 'B3C4D5E6F7G'.slice(0, 8)
}

function detailAltitude(u: GisUav) {
    return u.status === 'offline' ? 0 : Math.max(80, Math.round(u.battery * 1.2))
}

function detailSpeed(u: GisUav) {
    return u.status === 'mission' ? '12.5' : '0'
}

function detailSignal(u: GisUav) {
    return u.status === 'offline' ? 0 : 95
}

function enduranceMinutes(u: GisUav) {
    return Math.max(0, Math.round(u.battery * 0.35))
}

function onMapLoad(map: mars3d.Map) {
    marsMap = map
    try {
        map.basemap = '天地图影像'
    } catch {
        /* ignore */
    }

    uavLayer = new mars3d.layer.GraphicLayer({
        cluster: {
            enabled: true,
            pixelRange: 60,
            minimumClusterSize: 2,
            image(count: number) {
                const c = count >= 8 ? '#ef4444' : count >= 3 ? '#f59e0b' : '#22c55e'
                return mars3d.Util.getCircleImage(count, {
                    radius: 24,
                    color: c,
                    borderColor: '#ffffff',
                    borderWidth: 3,
                    fontColor: '#ffffff',
                })
            },
        },
    })
    airportLayer = new mars3d.layer.GraphicLayer()
    map.addLayer(uavLayer)
    map.addLayer(airportLayer)

    uavs.value.forEach((u) => {
        const g = new mars3d.graphic.DivGraphic({
            position: [u.lng, u.lat, 80],
            style: {
                html: `<img class="gismap-uav-icon" src="${uavMarkerIcon(u)}" alt="${u.id}" />`,
                horizontalOrigin: mars3d.Cesium.HorizontalOrigin.CENTER,
                verticalOrigin: mars3d.Cesium.VerticalOrigin.BOTTOM,
                clampToGround: true,
            },
            attr: { type: 'uav', ...u },
        })
        g.on(mars3d.EventType.click, () => {
            activeUav.value = u
            flyToUav(u)
        })
        uavLayer!.addGraphic(g)
    })

    airports.value.forEach((a) => {
        const g = new mars3d.graphic.DivGraphic({
            position: [a.lng, a.lat, 60],
            style: {
                ...airportMarkerStyle(),
                clampToGround: true,
            },
            attr: { type: 'airport', ...a },
            popup: `${a.name} · 关联 ${a.uavCount} 架`,
        })
        airportLayer!.addGraphic(g)
    })
}

function flyToUav(u: GisUav) {
    activeUav.value = u
    if (!marsMap) return
    marsMap.flyToPoint(new mars3d.LngLatPoint(u.lng, u.lat, 520), { duration: 1.2, pitch: -55, heading: marsMap.getCameraView()?.heading ?? 0 })
}

function mapZoomIn() {
    marsMap?.zoomIn()
}

function mapZoomOut() {
    marsMap?.zoomOut()
}

function mapFlyHome() {
    if (!marsMap) return
    marsMap.setCameraView({ ...gisMapHomeCamera }, { duration: 1.2 })
}

function tickClock() {
    const d = new Date()
    const p = (n: number) => String(n).padStart(2, '0')
    clockText.value = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

onMounted(() => {
    tickClock()
    clockTimer = setInterval(tickClock, 1000)
})

onBeforeUnmount(() => {
    if (clockTimer) clearInterval(clockTimer)
    uavLayer = null
    airportLayer = null
    marsMap = null
})
</script>

<style scoped lang="scss">
.gismap-page {
    --gismap-bg: #050b14;
    --gismap-panel: rgba(12, 22, 42, 0.92);
    --gismap-border: rgba(56, 189, 248, 0.25);
    --gismap-text: #e2e8f0;
    --gismap-muted: #94a3b8;
    height: 100vh;
    overflow: hidden;
    background: radial-gradient(120% 80% at 50% 0%, #0f1f3a 0%, var(--gismap-bg) 55%);
    color: var(--gismap-text);
    display: flex;
    flex-direction: column;
}

.gismap-header {
    flex-shrink: 0;
    height: 56px;
    padding: 0 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid var(--gismap-border);
    background: linear-gradient(90deg, rgba(15, 30, 60, 0.95), rgba(8, 16, 32, 0.6));

    &__brand {
        display: flex;
        align-items: center;
        gap: 10px;
    }

    &__logo {
        color: #38bdf8;
        filter: drop-shadow(0 0 8px rgba(56, 189, 248, 0.5));
    }

    &__title {
        font-size: 17px;
        font-weight: 600;
        letter-spacing: 0.02em;
    }

    &__meta {
        display: flex;
        align-items: center;
        gap: 24px;
    }

    &__clock {
        font-family: ui-monospace, monospace;
        font-size: 14px;
        color: var(--gismap-muted);
    }

    &__user {
        display: flex;
        align-items: center;
        gap: 10px;
    }

    &__avatar {
        border: 1px solid var(--gismap-border);
        background: #0f172a;
    }

    &__username {
        font-size: 14px;
        color: var(--gismap-text);
    }
}

.gismap-body {
    flex: 1;
    min-height: 0;
    display: flex;
}

.gismap-sidebar {
    width: 300px;
    flex-shrink: 0;
    padding: 12px;
    transition: width 0.2s ease;

    &.is-collapsed {
        width: 52px;
        padding: 0;

        .gismap-panel__body {
            display: none;
        }
    }
}

.gismap-panel {
    height: 100%;
    background: var(--gismap-panel);
    border: 1px solid var(--gismap-border);
    border-radius: 12px;
    backdrop-filter: blur(10px);
    overflow: hidden;
    display: flex;
    flex-direction: column;

    &__head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 14px;
        font-weight: 600;
        font-size: 14px;
        border-bottom: 1px solid rgba(148, 163, 184, 0.15);
        cursor: pointer;
        user-select: none;
    }

    &__collapse {
        color: var(--gismap-muted);
        transition: transform 0.2s;

        &.is-flip {
            transform: rotate(180deg);
        }
    }

    &__body {
        padding: 12px;
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        gap: 10px;
    }
}

.gismap-stat-row {
    display: flex;
    gap: 8px;
}

.gismap-stat {
    flex: 1;
    border-radius: 10px;
    padding: 10px 12px;
    border: 1px solid rgba(148, 163, 184, 0.12);
    background: rgba(15, 23, 42, 0.6);

    &--wide {
        flex: none;
    }

    &--ok .gismap-stat__value {
        color: #34d399;
    }

    &--muted .gismap-stat__value {
        color: #64748b;
    }

    &--mission {
        border-color: rgba(56, 189, 248, 0.35);
        background: rgba(14, 40, 71, 0.55);

        .gismap-stat__value {
            color: #38bdf8;
        }
    }

    &__label {
        font-size: 12px;
        color: var(--gismap-muted);
        margin-bottom: 4px;
    }

    &__value {
        font-size: 18px;
        font-weight: 700;
        // line-height: 1.1;
    }
}

.gismap-airport-block {
    margin-top: 4px;
    padding: 10px;
    border-radius: 10px;
    background: rgba(15, 23, 42, 0.45);
    border: 1px solid rgba(148, 163, 184, 0.1);

    &__title {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 13px;
        font-weight: 600;
        margin-bottom: 8px;
        color: var(--gismap-text);
    }

    &__icon {
        width: 18px;
        height: 18px;
    }

    &__row {
        display: flex;
        gap: 6px;
    }

    &__card {
        flex: 1;
        text-align: center;
        padding: 8px 4px;
        border-radius: 8px;
        background: rgba(30, 41, 59, 0.7);
        border: 1px solid rgba(148, 163, 184, 0.08);
    }

    &__name {
        display: block;
        font-size: 11px;
        color: var(--gismap-muted);
        margin-bottom: 4px;
    }

    &__num {
        font-size: 16px;
        font-weight: 700;
        color: #e2e8f0;
    }
}

.gismap-tabs {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
}

.gismap-tab {
    flex: 1;
    min-width: 56px;
    padding: 6px 4px;
    font-size: 12px;
    border-radius: 8px;
    border: 1px solid rgba(148, 163, 184, 0.2);
    background: rgba(15, 23, 42, 0.5);
    color: var(--gismap-muted);
    cursor: pointer;
    transition:
        background 0.15s,
        color 0.15s,
        border-color 0.15s;

    &.is-active {
        color: #e0f2fe;
        border-color: rgba(56, 189, 248, 0.55);
        background: rgba(14, 80, 130, 0.45);
    }
}

.gismap-uav-scroll {
    flex: 1;
    min-height: 120px;
}

.gismap-uav-card {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 8px;
    margin-bottom: 8px;
    border-radius: 10px;
    border: 1px solid rgba(148, 163, 184, 0.1);
    background: rgba(15, 23, 42, 0.55);
    cursor: pointer;
    transition:
        border-color 0.15s,
        background 0.15s;

    &:hover {
        border-color: rgba(56, 189, 248, 0.35);
        background: rgba(20, 50, 80, 0.45);
    }

    &__dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        flex-shrink: 0;

        &.is-online {
            background: #34d399;
            box-shadow: 0 0 8px #34d399;
        }

        &.is-mission {
            background: #38bdf8;
            box-shadow: 0 0 8px #38bdf8;
        }

        &.is-offline {
            background: #64748b;
        }
    }

    &__main {
        flex: 1;
        min-width: 0;
    }

    &__id {
        font-size: 14px;
        font-weight: 600;
    }

    &__sub {
        font-size: 11px;
        color: var(--gismap-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    &__status {
        font-size: 12px;
        color: var(--gismap-muted);
        flex-shrink: 0;
    }

    &__bat {
        display: flex;
        align-items: center;
        gap: 2px;
        font-size: 12px;
        font-weight: 600;
        flex-shrink: 0;

        &.is-high {
            color: #34d399;
        }

        &.is-mid {
            color: #fbbf24;
        }

        &.is-low {
            color: #f87171;
        }
    }
}

.gismap-more {
    text-align: center;
    font-size: 12px;
    color: #38bdf8;
    padding-top: 4px;
    cursor: default;
}

.gismap-map-wrap {
    flex: 1;
    min-width: 0;
    position: relative;
}

.gismap-detail {
    position: absolute;
    top: 8px;
    right: 12px;
    z-index: 20;
    width: 360px;
    max-height: calc(100% - 16px);
    overflow: auto;
    border-radius: 14px;
    border: 1px solid rgba(56, 189, 248, 0.2);
    background: rgba(8, 18, 36, 0.95);
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.35);
    padding: 12px;
    color: #e2e8f0;
    scrollbar-width: thin;
    scrollbar-color: rgba(100, 116, 139, 0.8) rgba(15, 23, 42, 0.5);

    &__head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 12px;
        padding-bottom: 10px;
        border-bottom: 1px solid rgba(148, 163, 184, 0.22);
    }
    &__title {
        font-size: 16px;
        font-weight: 700;
    }
    &__close {
        width: 26px;
        height: 26px;
        border: 0;
        color: #94a3b8;
        background: transparent;
        font-size: 22px;
        cursor: pointer;
    }
    &__section-title {
        margin: 10px 0 8px;
        color: #94a3b8;
        font-size: 13px;
        font-weight: 600;
    }
    &__status {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        border-radius: 999px;
        padding: 3px 10px;
        font-size: 12px;
        border: 1px solid transparent;
        .dot {
            width: 7px;
            height: 7px;
            border-radius: 50%;
            background: currentColor;
        }
        &.is-online {
            color: #22c55e;
            border-color: rgba(34, 197, 94, 0.35);
            background: rgba(34, 197, 94, 0.14);
        }
        &.is-mission {
            color: #3b82f6;
            border-color: rgba(59, 130, 246, 0.35);
            background: rgba(59, 130, 246, 0.14);
        }
        &.is-offline {
            color: #94a3b8;
            border-color: rgba(148, 163, 184, 0.35);
            background: rgba(148, 163, 184, 0.14);
        }
    }
    &__grid {
        display: grid;
        gap: 8px;
        &--2 {
            grid-template-columns: 1fr 1fr;
        }
    }
    &__item,
    &__card {
        border: 1px solid rgba(148, 163, 184, 0.2);
        border-radius: 10px;
        background: rgba(15, 23, 42, 0.45);
        padding: 10px;
    }
    &__label {
        color: #94a3b8;
        font-size: 12px;
    }
    &__value {
        font-size: 16px;
        font-weight: 700;
        color: #f1f5f9;
    }
    &__sub {
        color: #64748b;
        font-size: 12px;
    }
    &__row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 13px;
        strong {
            color: #34d399;
            font-size: 14px;
        }
        &--muted {
            color: #94a3b8;
            font-size: 12px;
            margin-top: 6px;
        }
    }
    &__progress {
        margin: 8px 0 6px;
        height: 8px;
        border-radius: 999px;
        overflow: hidden;
        background: rgba(100, 116, 139, 0.45);
        > span {
            display: block;
            height: 100%;
            border-radius: inherit;
            background: linear-gradient(90deg, #22c55e, #3b82f6);
        }
    }
    &__preview {
        height: 170px;
        border-radius: 12px;
        border: 1px solid rgba(148, 163, 184, 0.2);
        background: rgba(30, 41, 59, 0.45);
        color: #64748b;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
    }
    &__actions {
        margin-top: 12px;
        display: grid;
        grid-template-columns: 1fr 1fr 1fr;
        gap: 8px;
        button {
            height: 34px;
            border-radius: 999px;
            border: 1px solid rgba(148, 163, 184, 0.2);
            background: rgba(30, 41, 59, 0.8);
            color: #dbeafe;
            cursor: pointer;
            font-size: 12px;
            font-weight: 600;
        }
        .is-primary {
            background: linear-gradient(90deg, #1d4ed8, #2563eb);
            border-color: rgba(59, 130, 246, 0.5);
        }
    }
}

.gismap-detail::-webkit-scrollbar {
    width: 8px;
}

.gismap-detail::-webkit-scrollbar-track {
    border-radius: 999px;
    background: rgba(15, 23, 42, 0.46);
}

.gismap-detail::-webkit-scrollbar-thumb {
    border-radius: 999px;
    border: 1px solid rgba(148, 163, 184, 0.22);
    background: linear-gradient(180deg, rgba(100, 116, 139, 0.72), rgba(71, 85, 105, 0.72));
}

.gismap-detail::-webkit-scrollbar-thumb:hover {
    background: linear-gradient(180deg, rgba(148, 163, 184, 0.78), rgba(100, 116, 139, 0.78));
}

.gismap-map {
    position: absolute;
    inset: 0;
    height: 100%;
}

.gismap-legend {
    position: absolute;
    left: 16px;
    bottom: 88px;
    z-index: 10;
    padding: 10px 14px;
    border-radius: 10px;
    background: rgba(10, 18, 36, 0.88);
    border: 1px solid var(--gismap-border);
    font-size: 12px;
    color: var(--gismap-muted);
    pointer-events: none;

    &__title {
        font-weight: 600;
        color: var(--gismap-text);
        margin-bottom: 8px;
    }

    &__item {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 4px;

        &:last-child {
            margin-bottom: 0;
        }

        .dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;

            &.green {
                background: #34d399;
            }

            &.yellow {
                background: #fbbf24;
            }

            &.red {
                background: #f87171;
            }
        }
    }
}

.gismap-map-tools {
    position: absolute;
    right: 16px;
    bottom: 24px;
    z-index: 10;
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.gismap-tool-btn {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    border: 1px solid var(--gismap-border);
    background: rgba(10, 18, 36, 0.9);
    color: #e2e8f0;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition:
        background 0.15s,
        border-color 0.15s;

    &:hover {
        border-color: rgba(56, 189, 248, 0.55);
        background: rgba(14, 50, 86, 0.85);
    }
}
</style>

<style lang="scss">
/* Mars3D DivGraphic 注入的 HTML */
.gismap-uav-icon {
    width: 46px;
    height: 46px;
    object-fit: contain;
    filter: drop-shadow(0 2px 8px rgba(0, 0, 0, 0.35));
}

.gismap-ap-icon {
    width: 52px;
    height: 52px;
    object-fit: contain;
    filter: drop-shadow(0 2px 10px rgba(0, 0, 0, 0.3));
}

.gismap-map-wrap {
    .cesium-viewer-toolbar {
        left: auto !important;
        right: 56px !important;
        bottom: 120px !important;
    }
}
</style>
