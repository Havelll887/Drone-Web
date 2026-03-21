/**
 * 后台运维类菜单配置（与 nz_admin_rule 中对应菜单行保持一致）
 * 实际路由由登录后接口 / mock 返回的规则树经 handleAdminRoute 注册；本文件便于对照与扩展。
 */
import type { RouteRecordRaw } from 'vue-router'

export type AdminMenuConfig = {
    key: string
    order: number
    icon: string
    path: string
    name: string
    title: string
    /** 与 nz_admin_rule 按钮 name 一致，用于权限过滤 */
    permission: string
    component: () => Promise<unknown>
}

/** 不含「无人机管理」；与 00-drone 项目 adminMenuConfigs 对应项一致（路径改为本项目 views） */
export const adminMenuConfigs: AdminMenuConfig[] = [
    {
        key: 'home',
        order: 1,
        icon: 'fa fa-home',
        path: 'home',
        name: 'ops/home',
        title: '工作台',
        permission: 'ops/home/index',
        component: () => import('/@/views/backend/ops/home/index.vue'),
    },
    {
        key: 'tasks',
        order: 3,
        icon: 'fa fa-tasks',
        path: 'tasks',
        name: 'ops/tasks',
        title: '任务管理',
        permission: 'ops/tasks/index',
        component: () => import('/@/views/backend/ops/task/index.vue'),
    },
    {
        key: 'routes',
        order: 4,
        icon: 'fa fa-road',
        path: 'routes',
        name: 'ops/routes',
        title: '巡航路线',
        permission: 'ops/routes/index',
        component: () => import('/@/views/backend/ops/route/index.vue'),
    },
]

/**
 * 按权限名过滤后生成可挂到 admin 父路由下的子路由（可选；默认走动态菜单）
 */
export function buildAdminDynamicRoutes(allowedPermissions: string[]): RouteRecordRaw[] {
    return adminMenuConfigs
        .filter((menu) => allowedPermissions.includes(menu.permission))
        .map((menu) => ({
            path: menu.path,
            name: menu.name,
            component: menu.component,
            meta: {
                requiresAuth: true,
                order: menu.order,
                icon: menu.icon,
                permission: menu.permission,
                title: menu.title,
            },
        }))
}
