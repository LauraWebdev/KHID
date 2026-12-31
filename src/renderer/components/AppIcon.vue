<template>
    <span
        class="app-icon"
        :style="style"
        aria-hidden="true"
    ></span>
</template>

<script setup>
import { computed } from 'vue';

const icons = import.meta.glob('../assets/icons/*-symbolic.svg', { eager: true, query: '?url', import: 'default' });

const props = defineProps({
    name: {
        type: String,
        required: true,
    },
    size: {
        type: Number,
        default: 16,
    },
});

const style = computed(() => ({
    '--icon': `url("${icons[`../assets/icons/${props.name}-symbolic.svg`]}")`,
    '--size': `${props.size}px`,
}));
</script>

<style lang="scss">
.app-icon {
    flex: none;
    display: inline-block;
    width: var(--size);
    height: var(--size);
    background: currentColor;
    mask: var(--icon) center / contain no-repeat;
}
</style>
