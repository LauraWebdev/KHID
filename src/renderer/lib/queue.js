import { computed, ref } from 'vue';
import { useToasts } from '@/lib/toasts';

// Download queue
const items = ref([]);
let isListening = false;
let failures = 0;

const retry = (id) => window.khid.retryInQueue(id);
const retryFailed = () => window.khid.retryFailedInQueue();

function notifyFailure(item) {
    const { showToast } = useToasts();
    failures++;

    showToast({
        key: 'download-failed',
        text: failures === 1 ? `Couldn\'t download “${item.title}”` : `${failures} downloads failed`,
        action: { label: 'Retry', run: failures === 1 ? () => retry(item.id) : retryFailed },
        dismissed: () => (failures = 0),
    });
}

function listen() {
    isListening = true;

    window.khid.onQueueUpdated((queue) => {
        items.value = queue;
    });
    window.khid.onQueueItemChanged((item) => {
        const index = items.value.findIndex((candidate) => candidate.id === item.id);
        if (index === -1) return;

        if (item.state === 'failed' && items.value[index].state !== 'failed') notifyFailure(item);
        items.value[index] = item;
    });
    window.khid.getQueue().then((queue) => {
        items.value = queue;
    });
}

const groups = computed(() => {
    const result = [];
    for (const item of items.value) {
        let group = result.at(-1);
        if (!group || group.outputPath !== item.outputPath || group.title !== item.soundtrackTitle) {
            group = { id: item.id, title: item.soundtrackTitle, outputPath: item.outputPath, items: [] };
            result.push(group);
        }
        group.items.push(item);
    }
    return result;
});

export function useQueue() {
    if (!isListening) listen();

    return {
        items,
        groups,
        hasDone: computed(() => items.value.some((item) => item.state === 'done')),
        hasFailed: computed(() => items.value.some((item) => item.state === 'failed')),
        clearDone: () => window.khid.clearDoneFromQueue(),
        retryFailed,
        retry,
    };
}
