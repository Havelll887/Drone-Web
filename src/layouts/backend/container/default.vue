<template>
    <el-container class="layout-container">
        <Header />
        <el-container class="content-wrapper">
            <Aside />
            <Main />
        </el-container>
    </el-container>
    <!-- <CloseFullScreen v-if="navTabs.state.tabFullScreen" /> -->
    <UpdateNotice />
</template>

<script setup lang="ts">
import Aside from '/@/layouts/backend/components/aside.vue'
import Header from '/@/layouts/backend/components/header.vue'
import Main from '/@/layouts/backend/router-view/main.vue'
import CloseFullScreen from '/@/layouts/backend/components/closeFullScreen.vue'
import UpdateNotice from '/@/components/updateNotice/index.vue'
import { useNavTabs } from '/@/stores/navTabs'
const navTabs = useNavTabs()
</script>

<style scoped>
.layout-container {
    height: 100vh;
    width: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
}
.content-wrapper {
    flex: 1;
    min-height: 0;
    overflow: hidden;
    flex-direction: row;
    width: 100%;
}
</style>
