<template>
    <AppHeader :title="appHeaderTitle">
        <template #leftActions>
            <button
                v-if="route.name === 'queue'"
                class="flat"
                title="Add a soundtrack"
                @click="addDialog.open()"
            >
                <span class="icon ri-add-line"></span>
            </button>
            <button
                v-if="route.name !== 'queue'"
                class="flat"
                title="Back"
                @click="handleBack"
            >
                <span class="icon ri-arrow-left-line"></span>
            </button>
        </template>
        <template #rightActions>
            <button
                v-if="route.name === 'queue' && hasFailed"
                class="flat"
                title="Retry failed downloads"
                @click="retryFailed"
            >
                <span class="icon ri-restart-line"></span>
            </button>
            <button
                v-if="route.name === 'queue' && hasDone"
                class="flat"
                title="Clear finished downloads"
                @click="clearDone"
            >
                <span class="icon ri-delete-bin-5-line"></span>
            </button>
            <button
                class="flat"
                title="Settings"
                @click="handleSettings"
            >
                <span class="icon ri-settings-3-line"></span>
            </button>
        </template>
    </AppHeader>

    <main>
        <router-view></router-view>
    </main>

    <AddDialog ref="addDialog" />
</template>

<script setup>
import { computed, ref } from 'vue';
import AppHeader from '@/components/AppHeader.vue';
import AddDialog from '@/components/AddDialog.vue';
import router from '@/router';
import { useRoute } from 'vue-router';
import { useQueue } from '@/lib/queue';

const route = useRoute();
const appHeaderTitle = computed(() => {
    switch (route.name) {
        default:
            return 'KHInsider Downloader';
        case 'queue':
            return 'Download Queue';
        case 'settings':
            return 'Settings';
    }
});

const addDialog = ref(null);
const { hasDone, hasFailed, clearDone, retryFailed } = useQueue();

const handleSettings = () => {
    router.push({ name: 'settings' });
};
const handleBack = () => {
    router.push({ name: 'queue' });
};
</script>

<style lang="scss">
#app {
    position: absolute;
    inset: 0;
    overflow: hidden;
    display: grid;
    grid-template-rows: auto 1fr;

    & > main {
        overflow-y: auto;
    }
}
</style>
