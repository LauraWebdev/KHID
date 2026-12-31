<template>
    <svg
        class="app-spinner"
        :width="size"
        :height="size"
        viewBox="0 0 16 16"
        role="img"
        aria-label="Loading"
    >
        <circle
            class="track"
            cx="8"
            cy="8"
            r="6"
        />
        <circle
            class="arc"
            cx="8"
            cy="8"
            r="6"
        />
    </svg>
</template>

<script setup>
defineProps({
    size: {
        type: Number,
        default: 16,
    },
});
</script>

<style lang="scss" scoped>
.app-spinner {
    flex: none;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    animation: rotation 1.2s linear infinite;

    & .track {
        opacity: 0.15;
    }
    & .arc {
        stroke-dasharray: 9.4 28.3;
        animation: length 2.4s ease-in-out infinite;
    }
}

@keyframes rotation {
    100% {
        transform: rotate(360deg);
    }
}
@keyframes length {
    50% {
        stroke-dasharray: 22 15.7;
    }
}
</style>
