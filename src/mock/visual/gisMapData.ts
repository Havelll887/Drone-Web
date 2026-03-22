/**
 * GIS 大屏演示数据：无人机行数据源自 nz_equipment_aircraft mock；
 * 机场与坐标与 flySqlMockApi 中项目/设备演示数据对齐，便于联调认知一致。
 */
import { nzequipmentAircraftRows } from '/@/mock/fromFlySql/nz_equipment_aircraft'

export type GisUavStatus = 'online' | 'offline' | 'mission'

export interface GisUav {
    id: string
    aircraftMockId: number
    modelName: string
    firmware: string
    status: GisUavStatus
    battery: number
    lng: number
    lat: number
}

export interface GisAirport {
    id: string
    name: string
    lng: number
    lat: number
    /** 该机场关联/停靠无人机数量，用于图例分档 */
    uavCount: number
    /** 与设备 mode_code 语义一致，用于侧栏「执行中/空闲」演示 */
    modeCode: number
    online: boolean
}

function aircraftTemplate(index: number) {
    const rows = nzequipmentAircraftRows as readonly { id: number; name: string; firmware_version: string }[]
    return rows[index % rows.length]
}

/** 由 mock 飞行器型号展开为机队列表（静态状态与坐标为演示用） */
export function buildGisMapUavs(): GisUav[] {
    const statuses: GisUavStatus[] = ['online', 'online', 'mission', 'offline', 'online', 'mission', 'offline']
    const batteries = [98, 76, 45, 0, 88, 62, 12]
    const positions: [number, number][] = [
        [105.552, 30.478],
        [105.568, 30.462],
        [104.072, 30.655],
        [105.56, 30.45],
        [106.548, 29.568],
        [104.058, 30.662],
        [105.575, 30.472],
    ]
    return statuses.map((status, i) => {
        const ac = aircraftTemplate(i)
        return {
            id: `UAV-${String(i + 1).padStart(3, '0')}`,
            aircraftMockId: ac.id,
            modelName: ac.name,
            firmware: ac.firmware_version,
            status,
            battery: batteries[i] ?? 0,
            lng: positions[i][0],
            lat: positions[i][1],
        }
    })
}

/** 机场演示：名称与 flySqlMockApi equipments / projects 一致，数量档覆盖绿/黄/红图例 */
export function buildGisMapAirports(): GisAirport[] {
    return [
        { id: 'AP-01', name: '机场A-01', lng: 105.5646, lat: 30.469187, uavCount: 2, modeCode: 0, online: true },
        { id: 'AP-02', name: '机场B-01', lng: 104.0657, lat: 30.6595, uavCount: 5, modeCode: 4, online: true },
        { id: 'AP-03', name: '机场C-01', lng: 106.5516, lat: 29.563, uavCount: 8, modeCode: 1, online: true },
    ]
}

/** 图例：&lt;3 绿，3～7 黄，≥8 红 */
export function airportLegendTier(count: number): 'green' | 'yellow' | 'red' {
    if (count >= 8) return 'red'
    if (count < 3) return 'green'
    return 'yellow'
}

export const gisMapHomeCamera = {
    lat: 30.469187,
    lng: 105.5646,
    alt: 930.2,
    heading: 2.1,
    pitch: -55.2,
} as const
