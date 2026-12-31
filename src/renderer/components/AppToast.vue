<template>
    <Transition name="toast">
        <div
            v-if="toast"
            class="app-toast"
            role="status"
        >
            <span>{{ toast.text }}</span>
            <button
                v-if="toast.action"
                class="action"
                @click="handleAction"
            >
                {{ toast.action.label }}
            </button>
            <button
                class="flat icon-button dismiss"
                v-tooltip="'Dismiss'"
                @click="dismissToast"
            >
                <AppIcon name="window-close" />
            </button>
        </div>
    </Transition>
</template>

<script setup>
import AppIcon from '@/components/AppIcon.vue';
import { useToasts } from '@/lib/toasts';

const { toast, dismissToast } = useToasts();

const handleAction = () => {
    const { run } = toast.value.action;
    dismissToast();
    run();
};
</script>

<style lang="scss" scoped>
.app-toast {
    position: fixed;
    left: 50%;
    bottom: 24px;
    transform: translateX(-50%);
    max-width: calc(100vw - 24px);
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 6px 6px 18px;
    border-radius: 150px;
    background: var(--toast-bg-color);
    color: var(--toast-fg-color);
    box-shadow: var(--card-shadow);

    & span {
        margin-right: 6px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    & button {
        border-radius: 9999px;
    }
}

.toast-enter-active,
.toast-leave-active {
    transition: var(--transition) all;
}
.toast-enter-from,
.toast-leave-to {
    opacity: 0;
    transform: translateX(-50%) translateY(12px);
}
</style>
