<template>
    <div
        class="wrapper"
        :style="{ maxWidth: `${maxWidth}px` }"
    >
        <slot />
    </div>
</template>

<script setup>
defineProps({
    maxWidth: {
        type: Number,
        default: 600,
    },
});
</script>

<style lang="scss" scoped>
.wrapper {
    width: 100%;
    margin: 0 auto;
    padding: 24px 12px;
    display: flex;
    flex-direction: column;
    gap: 24px;
}
</style>
