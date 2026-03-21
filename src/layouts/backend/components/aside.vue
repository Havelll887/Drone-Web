<template>
     <!-- v-if="!navTabs.state.tabFullScreen" -->
    <el-aside
        :class="['layout-aside-' + config.layout.layoutMode + ' ' + (config.layout.shrink ? 'shrink' : ''), 'menu']"
    >
        <MenuVertical />
    </el-aside>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import MenuVertical from '/@/layouts/backend/components/menus/menuVertical.vue'
import { useConfig } from '/@/stores/config'
import { useNavTabs } from '/@/stores/navTabs'
import { SYSTEM_ZINDEX } from '/@/stores/constant/common'

defineOptions({
    name: 'layout/aside',
})

const config = useConfig()
const navTabs = useNavTabs()

const menuWidth = computed(() => config.menuWidth())
</script>

<style scoped lang="scss">
.layout-aside-Default {
    background: var(--ba-bg-color-overlay);
    height: 100%;
    border-radius: var(--el-border-radius-base);
    overflow: hidden;
    transition: width 0.3s ease;
    width: v-bind(menuWidth);
}
.layout-aside-Classic,
.layout-aside-Double {
    background: var(--ba-bg-color-overlay);
    margin: 0;
    height: 100%;
    overflow: hidden;
    transition: width 0.3s ease;
    width: v-bind(menuWidth);
}
.shrink {
    position: fixed;
    top: 0;
    left: 0;
    z-index: v-bind('SYSTEM_ZINDEX');
}

.menu {
    border-right: 1px solid #0000001a;

    /* 侧栏菜单：圆角条、选中浅蓝底+品牌蓝字、悬停浅灰底（与顶栏主题色变量对齐） */
    :deep(.layouts-menu-vertical) {
        --el-menu-active-color: #3b82f6;
        --el-menu-hover-bg-color: transparent;
        padding-left: 10px;
        padding-right: 10px;
    }

    :deep(.el-menu-item),
    :deep(.el-sub-menu__title) {
        border-radius: 10px;
    }

    :deep(.el-menu-item:not(.is-active):hover),
    :deep(.el-sub-menu:not(.is-active) > .el-sub-menu__title:hover) {
        background-color: #f3f4f6 !important;
    }

    :deep(.el-menu-item.is-active) {
        background-color: #edf2ff !important;
        color: #3b82f6 !important;
    }

    :deep(.el-menu-item.is-active:hover) {
        background-color: #edf2ff !important;
    }

    :deep(.el-sub-menu.is-active > .el-sub-menu__title) {
        background-color: #edf2ff !important;
        color: #3b82f6 !important;
    }

    :deep(.el-sub-menu.is-active > .el-sub-menu__title:hover) {
        background-color: #edf2ff !important;
    }
}
</style>
