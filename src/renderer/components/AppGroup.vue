<template>
    <section class="app-group">
        <header v-if="title">
            <div class="heading">
                <h2>{{ title }}</h2>
                <p
                    v-if="description"
                    class="dim"
                >
                    {{ description }}
                </p>
            </div>
            <slot name="suffix" />
        </header>
        <slot />
    </section>
</template>

<script setup>
defineProps({
    title: {
        type: String,
        default: '',
    },
    description: {
        type: String,
        default: '',
    },
});
</script>

<style lang="scss" scoped>
.app-group {
    display: flex;
    flex-direction: column;
    gap: 6px;

    & header {
        display: flex;
        align-items: flex-end;
        gap: 12px;
        margin-bottom: 6px;

        & .heading {
            flex: 1;
            min-width: 0;
            display: flex;
            flex-direction: column;
            gap: 6px;
            overflow-wrap: anywhere;
        }
    }
}
</style>
