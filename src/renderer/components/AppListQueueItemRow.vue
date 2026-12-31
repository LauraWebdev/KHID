<template>
    <AppListRow
        class="queue-item-row"
        :class="`state-${queueItem.state}`"
        :title="queueItem.title"
    >
        <template
            v-if="queueItem.state === 'failed'"
            #subtitle
        >
            <span class="small error">
                <AppIcon
                    name="dialog-warning"
                    :size="14"
                />
                <span>{{ queueItem.error }}</span>
            </span>
        </template>
        <template
            v-else-if="queueItem.state === 'downloading'"
            #subtitle
        >
            <span class="progress">
                <span
                    class="progress-bar"
                    role="progressbar"
                    aria-label="Download progress"
                    aria-valuemin="0"
                    aria-valuemax="100"
                    :aria-valuenow="itemProgress"
                >
                    <span
                        class="value"
                        :style="`width: ${queueItem.progress}%`"
                    ></span>
                </span>
                <span class="small dim">{{ `${itemProgress}\u00a0%` }}</span>
            </span>
        </template>

        <button
            v-if="queueItem.state === 'failed'"
            class="flat icon-button"
            v-tooltip="'Retry'"
            @click="retry(queueItem.id)"
        >
            <AppIcon name="view-refresh" />
        </button>
        <span
            v-if="queueItem.state === 'done'"
            class="done dim"
            role="img"
            aria-label="Downloaded"
        >
            <AppIcon name="object-select" />
        </span>
    </AppListRow>
</template>

<script setup>
import { computed } from 'vue';
import AppIcon from '@/components/AppIcon.vue';
import AppListRow from '@/components/AppListRow.vue';
import { useQueue } from '@/lib/queue';

const props = defineProps({
    queueItem: {
        type: Object,
        required: true,
    },
});

const { retry } = useQueue();

const itemProgress = computed(() => Math.round(props.queueItem.progress));
</script>

<style lang="scss" scoped>
.queue-item-row {
    & .error {
        display: flex;
        align-items: center;
        gap: 6px;
        color: var(--error-color);
        user-select: text;
        -webkit-user-select: text;
    }

    & .progress {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 3px 0 2px;

        & .progress-bar {
            flex: 1;
            height: 8px;
            border-radius: 99px;
            background: color-mix(in srgb, currentColor 15%, transparent);
            overflow: hidden;

            & .value {
                display: block;
                height: 100%;
                border-radius: 99px;
                background: var(--accent-bg-color);
            }
        }
        & .small {
            min-width: 4ch;
            text-align: right;
            font-variant-numeric: tabular-nums;
        }
    }

    & .done {
        display: flex;
        padding: 0 9px;
    }
}
</style>
