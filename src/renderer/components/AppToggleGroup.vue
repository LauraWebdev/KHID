<template>
    <div
        class="app-toggle-group"
        role="radiogroup"
    >
        <button
            v-for="option in options"
            :key="option.value"
            class="plain"
            :class="{ active: option.value === modelValue }"
            role="radio"
            :aria-checked="option.value === modelValue"
            :disabled="disabled"
            @click="emit('update:modelValue', option.value)"
        >
            {{ option.label }}
        </button>
    </div>
</template>

<script setup>
defineProps({
    // { value, label }
    options: {
        type: Array,
        required: true,
    },
    modelValue: {
        type: String,
        default: '',
    },
    disabled: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(['update:modelValue']);
</script>

<style lang="scss" scoped>
.app-toggle-group {
    flex: none;
    display: flex;
    height: 34px;
    padding: 3px;
    border-radius: 9px;
    background: color-mix(in srgb, currentColor 10%, transparent);

    & button {
        height: 28px;
        padding: 0 14px;
        border-radius: 6px;
        transition: var(--transition) background;

        &:disabled {
            opacity: var(--disabled-opacity);
        }
        &:not(.active):not(:disabled):hover {
            background: color-mix(in srgb, currentColor 7%, transparent);
        }
        &.active {
            font-weight: 700;
            background: color-mix(in srgb, currentColor 20%, transparent);
        }
    }
}

@media (prefers-color-scheme: light) {
    .app-toggle-group button.active {
        background: #ffffff;
        box-shadow: 0 1px 3px 1px rgb(0 0 6 / 7%);
    }
}
</style>
