<template>
    <div
        class="app-status-page"
        :class="{ compact }"
    >
        <div class="image">
            <slot name="image">
                <AppIcon
                    class="dim"
                    :name="icon"
                    :size="128"
                />
            </slot>
        </div>
        <div class="text">
            <h1 :class="compact ? 'title-2' : 'title-1'">{{ title }}</h1>
            <p v-if="description">{{ description }}</p>
        </div>
        <slot />
    </div>
</template>

<script setup>
import AppIcon from '@/components/AppIcon.vue';

defineProps({
    icon: {
        type: String,
        default: '',
    },
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        default: '',
    },
    compact: {
        type: Boolean,
        default: false,
    },
});
</script>

<style lang="scss" scoped>
.app-status-page {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 36px;
    padding: 36px 12px;
    text-align: center;

    &.compact {
        gap: 24px;
        padding: 24px 12px;
    }

    & .image {
        display: flex;
    }
    & .text {
        display: flex;
        flex-direction: column;
        gap: 12px;

        & p {
            line-height: 1.4;
        }
    }
}
</style>
