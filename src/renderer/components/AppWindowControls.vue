<template>
    <div
        v-if="buttons.length > 0"
        class="window-controls"
    >
        <button
            v-for="button in buttons"
            :key="button"
            class="plain window-button"
            v-tooltip="BUTTONS[button].label(maximized)"
            @click="BUTTONS[button].action()"
        >
            <span><AppIcon :name="BUTTONS[button].icon(maximized)" /></span>
        </button>
    </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';
import AppIcon from '@/components/AppIcon.vue';

const BUTTONS = {
    minimize: { label: () => 'Minimize', icon: () => 'window-minimize', action: () => window.khid.minimizeWindow() },
    maximize: {
        label: (maximized) => (maximized ? 'Restore' : 'Maximize'),
        icon: (maximized) => (maximized ? 'window-restore' : 'window-maximize'),
        action: () => window.khid.toggleMaximizeWindow(),
    },
    close: { label: () => 'Close', icon: () => 'window-close', action: () => window.khid.closeWindow() },
};

const props = defineProps({
    // start or end
    side: {
        type: String,
        required: true,
    },
});

const controls = ref({ start: [], end: [] });
const maximized = ref(false);
const buttons = computed(() => controls.value[props.side]);

let stopListening = null;
onMounted(async () => {
    stopListening = window.khid.onWindowStateChanged((state) => {
        maximized.value = state.maximized;
    });

    const [appInfo, state] = await Promise.all([window.khid.getAppInfo(), window.khid.getWindowState()]);
    controls.value = appInfo.windowControls;
    maximized.value = state.maximized;
});
onUnmounted(() => {
    stopListening?.();
});
</script>

<style lang="scss" scoped>
.window-controls {
    display: flex;
}
</style>
