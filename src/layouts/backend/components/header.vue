<template>
    <el-header class="layout-header">
        <Logo />
        <div class="header-user-info">
            <el-button @click="handleGISClick">GIS大屏</el-button>
            <div class="header-user-info-name">
                <span class="header-user-name">{{ adminInfo.username }}</span>
                <span class="header-user-role">超级管理员</span>
            </div>

            <el-avatar :size="36" :icon="UserFilled"></el-avatar>

            <el-button class="header-logout-btn" link @click="outLogin">
                <el-icon>
                    <SwitchButton />
                </el-icon>
            </el-button>
        </div>
    </el-header>
</template>
<script setup lang="ts">
import Logo from '/@/layouts/backend/components/logo.vue'
import { useConfig } from '/@/stores/config'
import { useAdminInfo } from '/@/stores/adminInfo'
import { useRouter } from 'vue-router'
import { SwitchButton, UserFilled } from '@element-plus/icons-vue'
import DefaultNavBar from '/@/layouts/backend/components/navBar/default.vue'
import ClassicNavBar from '/@/layouts/backend/components/navBar/classic.vue'
import StreamlineNavBar from '/@/layouts/backend/components/menus/menuHorizontal.vue'
import DoubleNavBar from '/@/layouts/backend/components/navBar/double.vue'

defineOptions({
    name: 'layout/header',
    components: { DefaultNavBar, ClassicNavBar, StreamlineNavBar, DoubleNavBar },
})

const config = useConfig()
const adminInfo = useAdminInfo()
const router = useRouter()

const outLogin = () => {
    adminInfo.outLogin()
    localStorage.clear()
    router.push('/admin/login')
}

const handleGISClick = () => {
    // router.push({ name: 'gismap' })
    const { href } = router.resolve({ name: 'gismap' })
    window.open(href, '_blank')
}
</script>

<style scoped lang="scss">
.layout-header {
    height: auto;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background-color: #fff;
    border-bottom: 1px solid var(--el-border-color);
    box-shadow: var(--el-box-shadow-light);

}

.header-user-info {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-right: 16px;
}




.header-user-info-name {
    display: flex;
    align-items: end;
    flex-direction: column;
    justify-content: center;

    .header-user-name {
        font-size: 14px;
        font-weight: 600;
        max-width: 160px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .header-user-role {
        font-size: 12px;
        color: #9ca3af;
        white-space: nowrap;
    }
}

.header-logout-btn {
    margin-left: 4px;
}
</style>
