<template>
    <dialog
        ref="dialog"
        class="app-dialog"
        :style="{ '--width': `${width}px` }"
        :aria-label="label || title"
        @cancel="handleCancel"
        @close="emit('close')"
    >
        <AppHeader
            v-if="header"
            :title="title"
        >
            <template #leftActions>
                <slot name="leftActions" />
            </template>
            <template #rightActions>
                <slot name="rightActions">
                    <button
                        v-if="closeButton"
                        class="plain window-button"
                        v-tooltip="'Close'"
                        @click="closeDialog"
                    >
                        <span><AppIcon name="window-close" /></span>
                    </button>
                </slot>
            </template>
        </AppHeader>
        <slot name="header" />

        <main>
            <slot name="default" />
        </main>
    </dialog>
</template>

<script setup>
import { ref } from 'vue';
import AppHeader from '@/components/AppHeader.vue';
import AppIcon from '@/components/AppIcon.vue';

const dialog = ref(null);

const props = defineProps({
    header: {
        type: Boolean,
        default: false,
    },
    title: {
        type: String,
        required: false,
    },
    label: {
        type: String,
        default: '',
    },
    width: {
        type: Number,
        default: 480,
    },
    closeButton: {
        type: Boolean,
        default: false,
    },
    canClose: {
        type: Boolean,
        default: true,
    },
});

const emit = defineEmits(['close']);

const openDialog = () => {
    dialog.value.showModal();
};
const closeDialog = () => {
    dialog.value.close();
};
const handleCancel = (event) => {
    if (!props.canClose) event.preventDefault();
};

defineExpose({
    openDialog,
    closeDialog,
});
</script>

<style lang="scss" scoped>
.app-dialog {
    width: min(var(--width), 100vw - 24px);
    max-width: none;
    max-height: calc(100vh - 48px);
    padding: 0;
    border: 0;
    border-radius: 15px;
    background: var(--dialog-bg-color);
    color: var(--window-fg-color);
    box-shadow: var(--dialog-shadow);
    outline: 1px solid var(--dialog-outline-color);
    outline-offset: -1px;
    overflow: hidden;
    -webkit-app-region: no-drag;

    &[open] {
        display: flex;
        flex-direction: column;
        animation: var(--transition) open;
    }
    &::backdrop {
        background: var(--dialog-backdrop-color);
    }

    & main {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        overflow-y: auto;
    }
}

@keyframes open {
    0% {
        opacity: 0;
        transform: scale(0.9);
    }
}
</style>
