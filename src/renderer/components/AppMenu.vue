<template>
    <button
        ref="trigger"
        class="flat icon-button"
        :class="{ active: isOpen }"
        v-tooltip="isOpen ? '' : label"
        :popovertarget="id"
        aria-haspopup="menu"
        :aria-expanded="isOpen"
    >
        <AppIcon :name="icon" />
    </button>
    <div
        ref="menu"
        :id="id"
        class="app-menu"
        role="menu"
        tabindex="-1"
        popover
        @toggle="handleToggle"
        @keydown="handleKeydown"
    >
        <template
            v-for="(section, index) in sections"
            :key="index"
        >
            <hr v-if="index > 0" />
            <button
                v-for="item in section"
                :key="item.label"
                class="plain"
                role="menuitem"
                :disabled="item.disabled"
                @click="handleSelect(item)"
            >
                {{ item.label }}
            </button>
        </template>
    </div>
</template>

<script setup>
import { ref, useId } from 'vue';
import AppIcon from '@/components/AppIcon.vue';

defineProps({
    label: {
        type: String,
        required: true,
    },
    icon: {
        type: String,
        default: 'open-menu',
    },
    // Lists of { label, disabled, action }
    sections: {
        type: Array,
        required: true,
    },
});

const GAP = 6;
const MARGIN = 6;

const id = useId();
const trigger = ref(null);
const menu = ref(null);
const isOpen = ref(false);

const getItems = () => [...menu.value.querySelectorAll('button:not(:disabled)')];

const handleToggle = (event) => {
    isOpen.value = event.newState === 'open';
    if (!isOpen.value) return;

    const target = trigger.value.getBoundingClientRect();
    const width = menu.value.offsetWidth;
    const left = Math.min(Math.max(target.left + target.width / 2 - width / 2, MARGIN), window.innerWidth - width - MARGIN);
    menu.value.style.left = `${left}px`;
    menu.value.style.top = `${target.bottom + GAP}px`;
    menu.value.style.setProperty('--arrow-x', `${target.left + target.width / 2 - left}px`);

    menu.value.focus();
};

const handleKeydown = (event) => {
    const items = getItems();
    const index = items.indexOf(document.activeElement);
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step || items.length === 0) return;

    event.preventDefault();
    const next = index === -1 && step === -1 ? items.length - 1 : index + step;
    items[(next + items.length) % items.length].focus();
};

const handleSelect = (item) => {
    menu.value.hidePopover();
    item.action();
};

defineExpose({
    open: () => menu.value.showPopover(),
});
</script>

<style lang="scss" scoped>
.app-menu {
    position: fixed;
    inset: auto;
    margin: 0;
    min-width: 200px;
    padding: 6px;
    border: 0;
    border-radius: 15px;
    background: var(--popover-bg-color);
    color: var(--window-fg-color);
    box-shadow: var(--popover-shadow);
    overflow: visible;
    outline: none;
    -webkit-app-region: no-drag;

    &:popover-open {
        display: flex;
        flex-direction: column;
        animation: var(--transition) open;
    }
    &::before {
        content: '';
        position: absolute;
        top: -6px;
        left: calc(var(--arrow-x) - 7px);
        width: 14px;
        height: 14px;
        border-radius: 3px 0 0 0;
        background: var(--popover-bg-color);
        transform: rotate(45deg);
    }

    & button {
        position: relative;
        min-height: 32px;
        padding: 0 12px;
        border-radius: 9px;
        white-space: nowrap;
        transition: var(--transition) background;

        &:disabled {
            opacity: var(--disabled-opacity);
        }
        &:not(:disabled):hover,
        &:focus-visible {
            outline: none;
            background: color-mix(in srgb, currentColor 10%, transparent);
        }
        &:not(:disabled):active {
            background: color-mix(in srgb, currentColor 19%, transparent);
        }
    }
    & hr {
        height: 1px;
        margin: 6px 0;
        border: 0;
        background: color-mix(in srgb, currentColor 15%, transparent);
    }
}

@keyframes open {
    0% {
        opacity: 0;
    }
}
</style>
