<template>
    <AppHeader
        title="KHID"
        :window-handle="true"
    >
        <template #leftActions>
            <AppWindowControls side="start" />
            <button
                class="flat icon-button"
                v-tooltip="'Add Soundtrack'"
                @click="addDialog.open()"
            >
                <AppIcon name="list-add" />
            </button>
        </template>
        <template #rightActions>
            <AppMenu
                ref="mainMenu"
                label="Main Menu"
                :sections="menuSections"
            />
            <AppWindowControls side="end" />
        </template>
    </AppHeader>

    <main>
        <DownloadQueue @add="addDialog.open()" />
    </main>

    <AppToast />
    <AddDialog ref="addDialog" />
    <PreferencesDialog ref="preferencesDialog" />
    <AboutDialog ref="aboutDialog" />
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';
import AboutDialog from '@/components/AboutDialog.vue';
import AddDialog from '@/components/AddDialog.vue';
import AppHeader from '@/components/AppHeader.vue';
import AppIcon from '@/components/AppIcon.vue';
import AppMenu from '@/components/AppMenu.vue';
import AppToast from '@/components/AppToast.vue';
import AppWindowControls from '@/components/AppWindowControls.vue';
import DownloadQueue from '@/components/DownloadQueue.vue';
import PreferencesDialog from '@/components/PreferencesDialog.vue';
import { useQueue } from '@/lib/queue';

const addDialog = ref(null);
const preferencesDialog = ref(null);
const aboutDialog = ref(null);
const mainMenu = ref(null);
const { hasDone, hasFailed, clearDone, retryFailed } = useQueue();

const menuSections = computed(() => [
    [
        { label: 'Retry Failed Downloads', disabled: !hasFailed.value, action: retryFailed },
        { label: 'Clear Finished Downloads', disabled: !hasDone.value, action: clearDone },
    ],
    [
        { label: 'Preferences', action: () => preferencesDialog.value.open() },
        { label: 'About KHID', action: () => aboutDialog.value.open() },
    ],
]);

const handleKeydown = (event) => {
    if (document.querySelector('dialog[open]')) return;

    if (event.key === 'F10') {
        mainMenu.value.open();
    } else if (event.ctrlKey && event.key === 'n') {
        addDialog.value.open();
    } else if (event.ctrlKey && event.key === ',') {
        preferencesDialog.value.open();
    } else if (event.ctrlKey && event.key === 'q') {
        window.khid.closeWindow();
    } else {
        return;
    }
    event.preventDefault();
};
onMounted(() => window.addEventListener('keydown', handleKeydown));
onUnmounted(() => window.removeEventListener('keydown', handleKeydown));
</script>

<style lang="scss">
#app {
    position: absolute;
    inset: 0;
    overflow: hidden;
    display: flex;
    flex-direction: column;

    & > main {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        overflow-y: auto;
    }
}
</style>
