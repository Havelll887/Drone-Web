/**
 * 会员中心模块路由配置
 * 定义 /user 及其子路由，使用会员中心布局（layouts/frontend/user）
 */
import type { RouteRecordRaw } from 'vue-router'

/**
 * 会员中心基础路由路径前缀
 */
export const memberCenterBaseRoutePath = '/user'

/**
 * 会员中心基础静态路由
 * 包含：布局容器、loading 过渡页等，具体业务路由通常由权限动态加载
 */
const memberCenterBaseRoute: RouteRecordRaw = {
    path: memberCenterBaseRoutePath,
    name: 'user',
    component: () => import('/@/layouts/frontend/user.vue'),
    // 进入会员中心后先到 loading 路由，处理权限和动态路由
    redirect: memberCenterBaseRoutePath + '/loading',
    meta: {
        title: `pagesTitle.user`,
    },
    children: [
        {
            path: 'loading/:to?',
            name: 'userMainLoading',
            component: () => import('/@/layouts/common/components/loading.vue'),
            meta: {
                title: `pagesTitle.loading`,
            },
        },
    ],
}

// 作为 default 导出，供 static.ts 的 glob 自动合并
export default memberCenterBaseRoute
