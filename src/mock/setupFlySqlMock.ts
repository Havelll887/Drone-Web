import { useAdminInfo } from '/@/stores/adminInfo'
import { useSiteConfig } from '/@/stores/siteConfig'
import { STORE_TAB_VIEW_CONFIG } from '/@/stores/constant/cacheKey'

export function setupFlySqlMockAuth() {
    // 清理可能由旧菜单缓存导致的异常路由状态
    window.localStorage.removeItem(STORE_TAB_VIEW_CONFIG)

    // 在进入后台布局之前补齐 token，避免被 `backend/index.vue` 的守卫踢回登录页
    const adminInfo = useAdminInfo()
    if (!adminInfo.token) {
        adminInfo.dataFill(
            {
                id: 1,
                username: 'admin',
                nickname: 'Admin',
                avatar: '',
                last_login_time: '',
                token: 'mock-token',
                refresh_token: 'mock-refresh-token',
                super: true,
            },
            false
        )
        adminInfo.setToken('mock-token', 'auth')
        adminInfo.setToken('mock-refresh-token', 'refresh')
        adminInfo.setSuper(true)
    }

    // 预置基础站点配置，减少初始化间隙可能出现的字段未定义错误
    const siteConfig = useSiteConfig()
    if (!siteConfig.siteName) {
        siteConfig.dataFill({
            siteName: 'DRONE',
            version: 'v1.0.0',
            cdnUrl: '',
            apiUrl: '',
            upload: {
                mode: 'local',
                allowedSuffixes: 'png,jpg,jpeg,webp,gif,pdf,zip,rar,doc,docx,xls,xlsx',
                allowedMimeTypes: '',
            },
            headNav: [],
            recordNumber: '',
            cdnUrlParams: '',
            initialize: false,
            userInitialize: false,
        })
    }
}

