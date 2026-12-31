import { computed, ref } from 'vue';

// Download queue of the main process, shared between components
const items = ref([]);
let isListening = false;

function listen() {
    isListening = true;

    window.khid.onQueueUpdated((queue) => {
        items.value = queue;
    });
    window.khid.onQueueItemChanged((item) => {
        const index = items.value.findIndex((candidate) => candidate.id === item.id);
        if (index !== -1) {
            items.value[index] = item;
        }
    });
    window.khid.getQueue().then((queue) => {
        items.value = queue;
    });
}

export function useQueue() {
    if (!isListening) listen();

    return {
        items,
        hasDone: computed(() => items.value.some((item) => item.state === 'done')),
        hasFailed: computed(() => items.value.some((item) => item.state === 'failed')),
        clearDone: () => window.khid.clearDoneFromQueue(),
        retryFailed: () => window.khid.retryFailedInQueue(),
    };
}
