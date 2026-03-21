/**
 * 应用路由入口文件
 * 负责：创建路由实例、配置全局守卫、按需加载语言包
 */
import { createRouter, createWebHashHistory } from 'vue-router'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import staticRoutes from '/@/router/static'
import { adminBaseRoutePath } from '/@/router/static/adminBase'
import { loading } from '/@/utils/loading'
import langAutoLoadMap from '/@/lang/autoload'
import { mergeMessage } from '/@/lang/index'
import { useConfig } from '/@/stores/config'
import { isAdminApp } from '/@/utils/common'
import { uniq } from 'lodash-es'

// 创建 Vue Router 实例，使用 Hash 模式
const router = createRouter({
    history: createWebHashHistory(),
    routes: staticRoutes,
})

// 全局前置守卫：每次路由跳转前执行
router.beforeEach((to, from, next) => {
    // 开启顶部进度条
    NProgress.configure({ showSpinner: false })
    NProgress.start()
    // 显示全局 loading（仅首次）
    if (!window.existLoading) {
        loading.show()
        window.existLoading = true
    }

    // --------- 按需动态加载页面语言包 ---------
    let loadPath: string[] = []
    const config = useConfig()
    if (to.path in langAutoLoadMap) {
        loadPath.push(...langAutoLoadMap[to.path as keyof typeof langAutoLoadMap])
    }
    // 根据当前应用（后台/前台）确定语言包路径前缀
    let prefix = ''
    if (isAdminApp(to.fullPath)) {
        prefix = './backend/' + config.lang.defaultLang
        // 后台应用：去除 path 中的 /admin，以匹配语言包文件路径
        const adminPath = to.path.slice(to.path.indexOf(adminBaseRoutePath) + adminBaseRoutePath.length)
        if (adminPath) loadPath.push(prefix + adminPath + '.ts')
    } else {
        prefix = './frontend/' + config.lang.defaultLang
        loadPath.push(prefix + to.path + '.ts')
    }

    // 根据路由 name 加载对应的语言包
    if (to.name) {
        loadPath.push(prefix + '/' + to.name.toString() + '.ts')
    }

    // 确保公共语言包只加载一次
    if (!window.loadLangHandle.publicMessageLoaded) window.loadLangHandle.publicMessageLoaded = []
    const publicMessagePath = prefix + '.ts'
    if (!window.loadLangHandle.publicMessageLoaded.includes(publicMessagePath)) {
        loadPath.push(publicMessagePath)
        window.loadLangHandle.publicMessageLoaded.push(publicMessagePath)
    }

    // 路径去重，避免重复加载
    loadPath = uniq(loadPath)

    // 遍历并动态加载所有语言包
    for (const key in loadPath) {
        loadPath[key] = loadPath[key].replaceAll('${lang}', config.lang.defaultLang)
        if (loadPath[key] in window.loadLangHandle) {
            window.loadLangHandle[loadPath[key]]().then((res: { default: anyObj }) => {
                const pathName = loadPath[key].slice(loadPath[key].lastIndexOf(prefix) + (prefix.length + 1), loadPath[key].lastIndexOf('.'))
                mergeMessage(res.default, pathName)
            })
        }
    }
    // --------- 动态加载语言包结束 ---------

    next()
})

// 全局后置守卫：路由加载完成后关闭 loading 和进度条
router.afterEach(() => {
    if (window.existLoading) {
        loading.hide()
    }
    NProgress.done()
})

// 导出路由实例
export default router
