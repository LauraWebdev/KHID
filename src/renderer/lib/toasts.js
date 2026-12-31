import { ref } from 'vue';

const TIMEOUT = 5000;

// { text, action: { label, run } }
const toast = ref(null);
let timer = null;
let onDismiss = null;

function dismissToast() {
    clearTimeout(timer);
    toast.value = null;
    onDismiss?.();
    onDismiss = null;
}

function showToast({ text, action = null, key = null, dismissed = null }) {
    if (toast.value && toast.value.key !== key) dismissToast();

    clearTimeout(timer);
    toast.value = { text, action, key };
    onDismiss = dismissed;
    timer = setTimeout(dismissToast, TIMEOUT);
}

export function useToasts() {
    return { toast, showToast, dismissToast };
}
