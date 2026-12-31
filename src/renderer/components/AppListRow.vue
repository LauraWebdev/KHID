<template>
    <component
        :is="tag"
        class="app-list-row"
        :class="{ activatable: tag !== 'div', plain: tag === 'button' }"
    >
        <div
            v-if="$slots.prefix"
            class="prefix"
        >
            <slot name="prefix" />
        </div>
        <div class="meta">
            <span>{{ title }}</span>
            <slot name="subtitle">
                <span
                    v-if="subtitle"
                    class="small dim"
                    >{{ subtitle }}</span
                >
            </slot>
        </div>
        <div
            v-if="$slots.default"
            class="suffix"
        >
            <slot />
        </div>
    </component>
</template>

<script setup>
defineProps({
    title: {
        type: String,
        required: true,
    },
    subtitle: {
        type: [String, Boolean],
        default: false,
    },
    tag: {
        type: String,
        default: 'div',
    },
});
</script>
