<template>
    <label
        class="app-list-row input-row"
        :class="{ disabled, error, 'has-value': val.length > 0 }"
    >
        <div class="field">
            <span class="title">{{ title }}</span>
            <input
                ref="input"
                type="text"
                v-model="val"
                :disabled="disabled"
                spellcheck="false"
                @input="handleInput"
                @keydown.enter="emit('submit')"
            />
        </div>
        <AppIcon
            class="indicator"
            :name="error ? 'dialog-warning' : 'document-edit'"
        />
    </label>
</template>

<script setup>
import { ref, watch } from 'vue';
import AppIcon from '@/components/AppIcon.vue';

const props = defineProps({
    title: {
        type: String,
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
    error: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(['update:modelValue', 'submit']);

const input = ref(null);
const val = ref('');

watch(
    () => props.modelValue,
    (nVal) => (val.value = nVal),
    {
        immediate: true,
    },
);

const handleInput = () => emit('update:modelValue', val.value);

defineExpose({
    focus: () => input.value?.focus(),
});
</script>

<style lang="scss">
.app-list-row.input-row {
    cursor: text;

    &:focus-within {
        outline: 2px solid var(--focus-ring-color);
        outline-offset: -2px;
    }
    &.disabled {
        opacity: var(--disabled-opacity);
    }

    & .field {
        position: relative;
        flex: 1;
        align-self: stretch;
        min-height: 50px;
        min-width: 0;
    }
    & .title {
        position: absolute;
        left: 0;
        right: 0;
        top: 50%;
        transform: translateY(-50%);
        opacity: var(--dim-opacity);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        transition: var(--transition) all;
    }
    & input {
        position: absolute;
        inset: 0;
        width: 100%;
        padding: 22px 0 6px;
        border: 0;
        outline: none;
        background: transparent;
        font: inherit;
        color: inherit;
        user-select: text;
        -webkit-user-select: text;
    }
    & .indicator {
        margin: 0 5px;
        opacity: 0.3;
        transition: var(--transition) opacity;
    }

    &.has-value .title,
    &:focus-within .title {
        top: 8px;
        transform: none;
        font-size: var(--font-size-small);
    }
    &:focus-within:not(.error) .indicator {
        opacity: 0;
    }

    &.error {
        & .title,
        & input,
        & .indicator {
            color: var(--error-color);
            opacity: 1;
        }
    }
}
</style>
