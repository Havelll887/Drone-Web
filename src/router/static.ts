/**
 * 静态路由配置
 * 汇集所有静态路由（首页、登录、404、401 等），并通过 glob 自动加载 ./static 目录下的子路由
 */
import type { RouteRecordRaw } from 'vue-router'
import { adminBaseRoutePath } from '/@/router/static/adminBase'
import { memberCenterBaseRoutePath } from '/@/router/static/memberCenterBase'

/**
 * 根据页面名称生成 i18n 标题的 key
 * @param name 页面名称
 * @returns 例如 pagesTitle.home
 */
const pageTitle = (name: string): string => {
    return `pagesTitle.${name}`
}

/**
 * 静态路由列表
 * 包含：首页、登录页、404/401、兜底重定向等
 * 末尾通过 import.meta.glob 自动合并 ./static 目录下的所有路由文件
 */
const staticRoutes: Array<RouteRecordRaw> = [
    {
        // 根路径，默认展示登录页
        path: '/',
        redirect: adminBaseRoutePath + '/login',
    },
    {
        // 管理员登录页 - 不放在 adminBaseRoute.children 因为登录页不需要使用后台的布局
        path: adminBaseRoutePath + '/login',
        name: 'adminLogin',
        component: () => import('/@/views/backend/login.vue'),
        meta: {
            title: pageTitle('adminLogin'),
        },
    },
    // {
    //     // 会员中心登录页（当前已注释）
    //     path: memberCenterBaseRoutePath + '/login',
    //     name: 'userLogin',
    //     component: () => import('/@/views/frontend/user/login.vue'),
    //     meta: {
    //         title: pageTitle('userLogin'),
    //     },
    // },
    {
        path: '/gismap',
        name: 'gismap',
        component: () => import('/@/views/visual/GisMap.vue'),
        meta: {
            title: 'GIS 地图',
        },
    },
    {
        // 未匹配到任何路由时，重定向到 404
        path: '/:path(.*)*',
        redirect: '/404',
    },
    {
        // 404
        path: '/404',
        name: 'notFound',
        component: () => import('/@/views/common/error/404.vue'),
        meta: {
            title: pageTitle('notFound'), // 页面不存在
        },
    },
    {
        // 后台找不到页面了-可能是路由未加载上
        path: adminBaseRoutePath + ':path(.*)*',
        redirect: (to) => {
            return {
                name: 'adminMainLoading',
                params: {
                    to: JSON.stringify({
                        path: to.path,
                        query: to.query,
                    }),
                },
            }
        },
    },
    {
        // 会员中心找不到页面了
        path: memberCenterBaseRoutePath + ':path(.*)*',
        redirect: (to) => {
            return {
                name: 'userMainLoading',
                params: {
                    to: JSON.stringify({
                        path: to.path,
                        query: to.query,
                    }),
                },
            }
        },
    },
    {
        // 无权限访问
        path: '/401',
        name: 'noPower',
        component: () => import('/@/views/common/error/401.vue'),
        meta: {
            title: pageTitle('noPower'),
        },
    },
]

// 使用 Vite 的 glob 导入，一次性加载 ./static 目录下所有 .ts 文件的默认导出
const staticFiles: Record<string, Record<string, RouteRecordRaw>> = import.meta.glob('./static/*.ts', { eager: true })
for (const key in staticFiles) {
    if (staticFiles[key].default) staticRoutes.push(staticFiles[key].default)
}

export default staticRoutes
