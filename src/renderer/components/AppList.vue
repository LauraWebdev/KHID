<template>
    <div class="app-list">
        <slot />
    </div>
</template>

<script setup></script>

<style lang="scss">
.app-list {
    display: flex;
    flex-direction: column;
    background: var(--card-bg-color);
    border-radius: 12px;
    box-shadow: var(--card-shadow);
    overflow: hidden;

    & .app-list-row {
        min-height: 50px;
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 0 12px;

        &:not(:first-child) {
            border-top: 1px solid var(--card-shade-color);
        }

        & .prefix {
            display: flex;
            margin-right: 6px;
        }
        & .meta {
            flex: 1;
            display: flex;
            flex-direction: column;
            gap: 3px;
            padding: 6px 0;
            min-width: 0;
            overflow-wrap: anywhere;
        }
        & .suffix {
            display: flex;
            align-items: center;
            gap: 6px;
        }

        &.activatable {
            width: 100%;
            transition: var(--transition) background;

            &:hover {
                background: color-mix(in srgb, currentColor 3%, transparent);
            }
            &:active {
                background: color-mix(in srgb, currentColor 8%, transparent);
            }
        }
    }
}
</style>
