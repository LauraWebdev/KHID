<template>
    <AppDialog
        ref="dialog"
        :header="true"
        title="Add a soundtrack"
    >
        <template #leftActions>
            <button
                @click="dialog.closeDialog()"
                :disabled="loading"
                v-if="step === 1"
            >
                <span>Cancel</span>
            </button>
            <button
                @click="handleBack"
                v-if="step === 2"
                :disabled="addingToQueue"
            >
                <span>Back</span>
            </button>
        </template>
        <template #rightActions>
            <button
                class="primary"
                :disabled="loading || albumUrlOrSlug.trim().length < 3"
                @click="handleLoadAlbum"
                v-if="step === 1"
            >
                <span>Continue</span>
            </button>
            <button
                class="primary"
                :disabled="addingToQueue || !outputPath || folderName.trim() === '' || format === '' || includedSongs.length === 0"
                @click="handleAddToQueue"
                v-if="step === 2"
            >
                <span>Add to queue</span>
            </button>
        </template>
        <template #default>
            <div
                v-if="!loading && step === 1"
                class="content"
            >
                <AppList>
                    <AppListInputRow
                        title="Album"
                        v-model="albumUrlOrSlug"
                        :disabled="loading"
                    />
                </AppList>

                <div
                    v-if="errorMessage"
                    class="error"
                >
                    {{ errorMessage }}
                </div>

                <div class="explainer">
                    <span>Examples:</span>
                    <span>- https://downloads.khinsider.com/game-soundtracks/album/portal</span>
                    <span>- downloads.khinsider.com/game-soundtracks/album/portal</span>
                    <span>- portal</span>
                </div>
            </div>
            <div
                v-if="!loading && step === 2"
                class="content"
            >
                <AppList>
                    <AppListActionRow
                        title="Output path"
                        :subtitle="outputPath || false"
                    >
                        <button
                            :disabled="addingToQueue"
                            @click="handleSelectOutputPath"
                        >
                            <span class="icon ri-folder-2-fill"></span>
                        </button>
                    </AppListActionRow>
                    <AppListInputRow
                        title="Folder name"
                        v-model="folderName"
                        :disabled="addingToQueue"
                    />
                    <AppListActionRow title="Format">
                        <div class="combo-buttons">
                            <button
                                v-for="item in album?.formats"
                                :key="item"
                                :class="{ primary: format === item }"
                                @click="format = item"
                                :disabled="addingToQueue"
                            >
                                <span>.{{ item }}</span>
                            </button>
                        </div>
                    </AppListActionRow>
                </AppList>

                <div
                    v-if="errorMessage"
                    class="error"
                >
                    {{ errorMessage }}
                </div>

                <AppList>
                    <AppListActionRow
                        v-for="song in album?.songs"
                        :key="song.url"
                        :title="song.title"
                    >
                        <button
                            v-if="includedSongs.includes(song.url)"
                            class="primary"
                            :disabled="addingToQueue"
                            @click="includedSongs = includedSongs.filter((url) => url !== song.url)"
                        >
                            <span class="icon ri-check-line"></span>
                        </button>
                        <button
                            v-if="!includedSongs.includes(song.url)"
                            :disabled="addingToQueue"
                            @click="includedSongs.push(song.url)"
                        >
                            <span class="icon ri-close-line"></span>
                        </button>
                    </AppListActionRow>
                </AppList>
            </div>
            <div
                v-if="loading"
                class="loading"
            >
                <AppSpinner />
                <span v-if="verifying">khinsider wants to check your browser. Finish the check in the window that just opened.</span>
            </div>
        </template>
    </AppDialog>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import AppDialog from '@/components/AppDialog.vue';
import AppList from '@/components/AppList.vue';
import AppListInputRow from '@/components/AppListInputRow.vue';
import AppSpinner from '@/components/AppSpinner.vue';
import AppListActionRow from '@/components/AppListActionRow.vue';

const dialog = ref(null);
const loading = ref(false);
const verifying = ref(false);
const errorMessage = ref('');
const albumUrlOrSlug = ref('');
const addingToQueue = ref(false);
const outputPath = ref('');
const folderName = ref('');
const format = ref('');

const album = ref(null);
const step = ref(1);
// URLs of the songs that will be downloaded
const includedSongs = ref([]);

const open = async () => {
    dialog.value.openDialog();

    // Use the default output path until one was picked
    if (!outputPath.value) {
        const settings = await window.khid.getSettings();
        outputPath.value = settings['output.defaultPath'] ?? '';
    }
};

const handleLoadAlbum = async () => {
    loading.value = true;
    errorMessage.value = '';

    try {
        const result = await window.khid.getSoundtrack(albumUrlOrSlug.value);
        if (result.ok) {
            album.value = result.soundtrack;
            folderName.value = album.value.slug;
            format.value = album.value.formats[0] ?? '';
            includedSongs.value = album.value.songs.map((song) => song.url);
            step.value = 2;
        } else {
            errorMessage.value = result.message;
        }
    } catch (error) {
        console.error(error);
        errorMessage.value = "Couldn't load the album.";
    }

    loading.value = false;
    verifying.value = false;
};

const handleBack = () => {
    errorMessage.value = '';
    step.value = 1;
};

const handleSelectOutputPath = async () => {
    const selectedPath = await window.khid.selectOutputPath(outputPath.value);
    if (selectedPath) {
        outputPath.value = selectedPath;
    }
};

const handleAddToQueue = async () => {
    loading.value = true;
    addingToQueue.value = true;
    errorMessage.value = '';

    try {
        const result = await window.khid.addToQueue({
            soundtrackTitle: album.value.title,
            outputPath: outputPath.value,
            folderName: folderName.value,
            format: format.value,
            songs: album.value.songs.filter((song) => includedSongs.value.includes(song.url)).map((song) => ({ title: song.title, url: song.url })),
        });

        if (result.ok) {
            step.value = 1;
            album.value = null;
            folderName.value = '';
            format.value = '';
            albumUrlOrSlug.value = '';
            includedSongs.value = [];
            dialog.value.closeDialog();
        } else {
            errorMessage.value = result.message;
        }
    } catch (error) {
        console.error(error);
        errorMessage.value = "Couldn't add the songs to the queue.";
    }

    loading.value = false;
    addingToQueue.value = false;
};

let stopListening = null;
onMounted(() => {
    stopListening = window.khid.onSoundtrackVerification((isVerifying) => {
        verifying.value = isVerifying;
    });
});
onUnmounted(() => {
    stopListening?.();
});

defineExpose({
    open,
});
</script>

<style lang="scss" scoped>
.content {
    display: grid;
    gap: 15px;

    & .error {
        color: rgb(var(--color-danger-300));
        line-height: 1.5rem;
    }
    & .explainer {
        display: flex;
        flex-direction: column;
        gap: 10px;
        color: var(--color-base-500);
        font-size: 0.85rem;
    }
    & .combo-buttons {
        display: flex;
        gap: 2px;
        border-radius: 6px;
        overflow: hidden;

        & button {
            border-radius: 0;
        }
    }
}
.loading {
    padding: 30px 0;
    display: flex;
    flex-direction: column;
    gap: 20px;
    justify-content: center;
    align-items: center;

    & span {
        color: var(--color-base-500);
        line-height: 1.5rem;
        text-align: center;
    }
}
</style>
