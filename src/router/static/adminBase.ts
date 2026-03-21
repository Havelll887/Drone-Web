/**
 * 后台管理模块路由配置
 * 定义 /admin 及其子路由，使用后台布局（layouts/backend）
 *
 * 登录后由接口/mock 注入的 tab 菜单见 nz_admin_rule；与 00-drone 对齐的运维菜单清单见 router/modules/admin-dynamic.ts
 */
import type { RouteRecordRaw } from 'vue-router'

/**
 * 后台基础路由路径前缀
 * 可于后台->系统配置中修改，程序会自动更新相关 API 入口及访问控制
 */
export const adminBaseRoutePath = '/admin'

/**
 * 后台基础静态路由
 * 包含：布局容器、loading 页、设备管理（设备/飞行器/负载市场）等
 */
const adminBaseRoute: RouteRecordRaw = {
    path: adminBaseRoutePath,
    name: 'admin',
    component: () => import('/@/layouts/backend/index.vue'),
    // 直接重定向到 loading 路由
    redirect: adminBaseRoutePath + '/loading',
    meta: {
        title: `pagesTitle.admin`,
    },
    children: [
        {
            // loading 过渡页，可选参数 :to 用于登录后跳转
            path: 'loading/:to?',
            name: 'adminMainLoading',
            component: () => import('/@/layouts/common/components/loading.vue'),
            meta: {
                title: `pagesTitle.loading`,
            },
        },
        // 工作台：静态注册，保证登录后立刻可进 /admin/home（动态菜单里同名路由会在 addRouteItem 中跳过）
        {
            path: 'home',
            name: 'ops/home',
            component: () => import('/@/views/backend/ops/home/index.vue'),
            meta: {
                title: '工作台',
                addtab: true,
                menu_type: 'tab',
                type: 'menu',
            },
        },
        // 设备管理模块（父级路由，带子菜单）
        {
            path: 'equipment',
            name: 'equipment',
            component: () => import('/@/views/backend/equipment/index.vue'),
            meta: {
                title: '设备管理',
            },
            children: [
                {
                    // 设备管理子页
                    path: 'device',
                    name: 'equipmentDevice',
                    component: () => import('/@/views/backend/equipment/device/index.vue'),
                    meta: {
                        title: '设备管理',
                    },
                },
                {
                    // 飞行器市场子页
                    path: 'aircraft',
                    name: 'equipmentAircraft',
                    component: () => import('/@/views/backend/equipment/aircraft/index.vue'),
                    meta: {
                        title: '飞行器市场',
                    },
                },
                {
                    // 负载市场子页
                    path: 'load',
                    name: 'equipmentLoad',
                    component: () => import('/@/views/backend/equipment/load/index.vue'),
                    meta: {
                        title: '负载市场',
                    },
                },
            ],
        },
    ],
}

// 作为 default 导出，供 static.ts 的 glob 自动合并
export default adminBaseRoute
