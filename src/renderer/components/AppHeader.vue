<template>
    <header
        class="app-header"
        :class="{ 'window-handle': windowHandle }"
    >
        <nav>
            <slot name="leftActions" />
        </nav>
        <div class="title">{{ title }}</div>
        <nav>
            <slot name="rightActions" />
        </nav>
    </header>
</template>

<script setup>
defineProps({
    title: {
        type: String,
        default: '',
    },
    windowHandle: {
        type: Boolean,
        default: false,
    },
});
</script>

<style lang="scss" scoped>
.app-header {
    flex: none;
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, auto) minmax(0, 1fr);
    align-items: center;
    gap: 6px;
    min-height: 47px;
    padding: 6px 7px 7px;

    &.window-handle {
        -webkit-app-region: drag;

        & nav > :deep(*) {
            -webkit-app-region: no-drag;
        }
    }

    & .title {
        padding: 0 12px;
        font-weight: 700;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    & nav {
        display: flex;
        gap: 6px;
        align-items: center;

        &:nth-child(3) {
            justify-content: flex-end;
        }
    }
}
</style>
