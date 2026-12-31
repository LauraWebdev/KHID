<template>
    <AppDialog
        ref="dialog"
        :header="true"
        :title="step === 2 ? album?.title : 'Add Soundtrack'"
        label="Add Soundtrack"
        :can-close="!loading && !addingToQueue"
    >
        <template #leftActions>
            <button
                class="flat"
                @click="dialog.closeDialog()"
                :disabled="loading"
                v-if="step === 1"
            >
                Cancel
            </button>
            <button
                class="flat icon-button"
                v-tooltip="'Back'"
                @click="handleBack"
                v-if="step === 2"
                :disabled="addingToQueue"
            >
                <AppIcon name="go-previous" />
            </button>
        </template>
        <template #rightActions>
            <button
                class="suggested"
                :disabled="loading || !canContinue"
                @click="handleLoadAlbum"
                v-if="step === 1"
            >
                Continue
            </button>
            <button
                class="suggested"
                :disabled="addingToQueue || !outputPath || folderName.trim() === '' || format === '' || includedSongs.size === 0"
                @click="handleAddToQueue"
                v-if="step === 2"
            >
                Add to Queue
            </button>
        </template>
        <template #default>
            <div
                v-if="loading"
                class="step-1"
            >
                <AppStatusPage
                    title="Loading Album"
                    :compact="true"
                >
                    <template #image>
                        <AppSpinner :size="64" />
                    </template>
                    <p class="dim">{{ verifying ? 'khinsider wants to check your browser. Finish the check in the window that just opened' : 'If khinsider asks for a browser check, finish it in the window that opens' }}</p>
                </AppStatusPage>
            </div>
            <Wrapper
                v-if="!loading && step === 1"
                class="step-1"
            >
                <AppGroup>
                    <AppList>
                        <AppListInputRow
                            ref="albumRow"
                            title="Album Link or ID"
                            v-model="albumUrlOrSlug"
                            :error="errorMessage !== ''"
                            @submit="handleLoadAlbum"
                        />
                    </AppList>
                    <p
                        v-if="errorMessage"
                        class="hint small error"
                    >
                        {{ errorMessage }}
                    </p>
                    <p
                        v-else
                        class="hint small dim"
                    >
                        Paste a link from downloads.khinsider.com or type the album ID, such as “portal”
                    </p>
                </AppGroup>
            </Wrapper>
            <Wrapper v-if="!loading && step === 2">
                <AppGroup>
                    <p
                        v-if="errorMessage"
                        class="hint error"
                    >
                        {{ errorMessage }}
                    </p>
                    <AppList>
                        <AppListRow
                            title="Output Folder"
                            :subtitle="outputPath || 'Not set'"
                        >
                            <button
                                class="flat icon-button"
                                v-tooltip="'Choose Folder'"
                                :disabled="addingToQueue"
                                @click="handleSelectOutputPath"
                            >
                                <AppIcon name="folder" />
                            </button>
                        </AppListRow>
                        <AppListInputRow
                            title="Folder Name"
                            v-model="folderName"
                            :disabled="addingToQueue"
                        />
                        <AppListRow title="Format">
                            <AppToggleGroup
                                :options="album.formats.map((item) => ({ value: item, label: item.toUpperCase() }))"
                                v-model="format"
                                :disabled="addingToQueue"
                            />
                        </AppListRow>
                    </AppList>
                </AppGroup>

                <AppGroup
                    title="Tags"
                    :description="canTag ? '' : `Tags can\'t be written to ${format.toUpperCase()} files`"
                >
                    <AppList>
                        <AppListInputRow
                            v-for="tag in TAGS"
                            :key="tag.name"
                            :title="tag.title"
                            v-model="tags[tag.name]"
                            :disabled="addingToQueue || !canTag"
                        />
                        <div class="app-list-row cover-row">
                            <div class="meta">
                                <span>Cover</span>
                                <span class="small dim">{{ coverSubtitle }}</span>
                            </div>
                            <div class="covers">
                                <button
                                    v-for="(cover, index) in album.covers"
                                    :key="cover.full"
                                    class="plain cover"
                                    :class="{ selected: selectedCover === index }"
                                    :aria-label="`Cover ${index + 1}`"
                                    :aria-pressed="selectedCover === index"
                                    :disabled="addingToQueue || !canTag"
                                    @click="toggleCover(index)"
                                >
                                    <img
                                        :src="cover.thumbnail"
                                        referrerpolicy="no-referrer"
                                        alt=""
                                    />
                                    <span
                                        v-if="selectedCover === index"
                                        class="badge"
                                    >
                                        <AppIcon
                                            name="object-select"
                                            :size="12"
                                        />
                                    </span>
                                </button>
                                <button
                                    v-if="coverFile"
                                    class="plain cover"
                                    :class="{ selected: selectedCover === 'file' }"
                                    :aria-label="coverFile.name"
                                    :aria-pressed="selectedCover === 'file'"
                                    :disabled="addingToQueue || !canTag"
                                    @click="toggleCover('file')"
                                >
                                    <img
                                        :src="coverFile.dataUrl"
                                        alt=""
                                    />
                                    <span
                                        v-if="selectedCover === 'file'"
                                        class="badge"
                                    >
                                        <AppIcon
                                            name="object-select"
                                            :size="12"
                                        />
                                    </span>
                                </button>
                                <button
                                    class="plain cover"
                                    v-tooltip="'Choose Image File'"
                                    :disabled="addingToQueue || !canTag"
                                    @click="coverInput.click()"
                                >
                                    <AppIcon
                                        name="insert-image"
                                        :size="24"
                                    />
                                </button>
                                <input
                                    ref="coverInput"
                                    type="file"
                                    accept="image/jpeg,image/png"
                                    hidden
                                    @change="handleSelectCover"
                                />
                            </div>
                        </div>
                    </AppList>
                </AppGroup>

                <AppGroup
                    title="Songs"
                    :description="`${includedSongs.size} of ${album.songs.length} selected`"
                >
                    <template #suffix>
                        <button
                            class="flat"
                            :disabled="addingToQueue"
                            @click="toggleAllSongs"
                        >
                            {{ includedSongs.size === album.songs.length ? 'Select None' : 'Select All' }}
                        </button>
                    </template>
                    <AppList>
                        <AppListRow
                            v-for="song in album.songs"
                            :key="song.url"
                            tag="label"
                            :title="song.title"
                        >
                            <template #prefix>
                                <input
                                    type="checkbox"
                                    :checked="includedSongs.has(song.url)"
                                    :disabled="addingToQueue"
                                    @change="toggleSong(song.url)"
                                />
                            </template>
                        </AppListRow>
                    </AppList>
                </AppGroup>
            </Wrapper>
        </template>
    </AppDialog>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue';
import AppDialog from '@/components/AppDialog.vue';
import AppGroup from '@/components/AppGroup.vue';
import AppIcon from '@/components/AppIcon.vue';
import AppList from '@/components/AppList.vue';
import AppListInputRow from '@/components/AppListInputRow.vue';
import AppListRow from '@/components/AppListRow.vue';
import AppSpinner from '@/components/AppSpinner.vue';
import AppStatusPage from '@/components/AppStatusPage.vue';
import AppToggleGroup from '@/components/AppToggleGroup.vue';
import Wrapper from '@/components/Wrapper.vue';

const TAGS = [
    { name: 'album', title: 'Album' },
    { name: 'artist', title: 'Artist' },
    { name: 'genre', title: 'Genre' },
];
const emptyTags = () => ({ album: '', artist: '', genre: '' });

const dialog = ref(null);
const albumRow = ref(null);
const loading = ref(false);
const verifying = ref(false);
const errorMessage = ref('');
const albumUrlOrSlug = ref('');
const addingToQueue = ref(false);
const outputPath = ref('');
const folderName = ref('');
const format = ref('');
const taggableFormats = ref([]);

const album = ref(null);
const step = ref(1);
const includedSongs = ref(new Set());

const tags = ref(emptyTags());
const coverFile = ref(null);
const selectedCover = ref(null);
const coverInput = ref(null);

const canContinue = computed(() => albumUrlOrSlug.value.trim().length >= 3);
const canTag = computed(() => taggableFormats.value.includes(format.value));
const coverSubtitle = computed(() => {
    if (selectedCover.value === null) return 'Keeps the cover of the songs';
    if (selectedCover.value === 'file') return coverFile.value.name;
    return `Image ${selectedCover.value + 1} of ${album.value.covers.length} from khinsider`;
});

const open = async () => {
    dialog.value.openDialog();
    nextTick(() => albumRow.value?.focus());

    // default output path until one was picked
    if (!outputPath.value) {
        const settings = await window.khid.getSettings();
        outputPath.value = settings['output.defaultPath'] ?? '';
    }
};

const handleLoadAlbum = async () => {
    if (loading.value || !canContinue.value) return;
    loading.value = true;
    errorMessage.value = '';

    try {
        const result = await window.khid.getSoundtrack(albumUrlOrSlug.value);
        if (result.ok) {
            album.value = result.soundtrack;
            folderName.value = album.value.slug;
            format.value = album.value.formats[0] ?? '';
            includedSongs.value = new Set(album.value.songs.map((song) => song.url));
            tags.value = emptyTags();
            coverFile.value = null;
            selectedCover.value = null;
            step.value = 2;
        } else {
            errorMessage.value = result.message;
        }
    } catch (error) {
        console.error(error);
        errorMessage.value = 'Couldn\'t load the album';
    }

    loading.value = false;
    verifying.value = false;
    if (step.value === 1) nextTick(() => albumRow.value?.focus());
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

const toggleCover = (cover) => {
    selectedCover.value = selectedCover.value === cover ? null : cover;
};

const handleSelectCover = (event) => {
    const [file] = event.target.files;
    event.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
        coverFile.value = { name: file.name, dataUrl: reader.result };
        selectedCover.value = 'file';
    };
    reader.readAsDataURL(file);
};

const toggleSong = (url) => {
    if (!includedSongs.value.delete(url)) includedSongs.value.add(url);
};

const toggleAllSongs = () => {
    const all = includedSongs.value.size === album.value.songs.length;
    includedSongs.value = new Set(all ? [] : album.value.songs.map((song) => song.url));
};

const getCover = () => {
    if (selectedCover.value === null) return null;
    return selectedCover.value === 'file' ? coverFile.value.dataUrl : album.value.covers[selectedCover.value].full;
};

const handleAddToQueue = async () => {
    addingToQueue.value = true;
    errorMessage.value = '';

    try {
        const result = await window.khid.addToQueue({
            soundtrackTitle: album.value.title,
            outputPath: outputPath.value,
            folderName: folderName.value,
            format: format.value,
            tags: canTag.value ? { ...tags.value } : {},
            cover: canTag.value ? getCover() : null,
            songs: album.value.songs.filter((song) => includedSongs.value.has(song.url)).map((song) => ({ title: song.title, url: song.url })),
        });

        if (result.ok) {
            dialog.value.closeDialog();
            step.value = 1;
            album.value = null;
            folderName.value = '';
            format.value = '';
            albumUrlOrSlug.value = '';
            includedSongs.value = new Set();
            tags.value = emptyTags();
            coverFile.value = null;
            selectedCover.value = null;
        } else {
            errorMessage.value = result.message;
        }
    } catch (error) {
        console.error(error);
        errorMessage.value = 'Couldn\'t add the songs to the queue';
    }

    addingToQueue.value = false;
};

let stopListening = null;
onMounted(async () => {
    stopListening = window.khid.onSoundtrackVerification((isVerifying) => {
        verifying.value = isVerifying;
    });
    taggableFormats.value = (await window.khid.getAppInfo()).taggableFormats;
});
onUnmounted(() => {
    stopListening?.();
});

defineExpose({
    open,
});
</script>

<style lang="scss" scoped>
.step-1 {
    min-height: 230px;
    display: flex;
    flex-direction: column;
}

.hint {
    padding: 0 12px;
    line-height: 1.4;
}
.error {
    color: var(--error-color);
    user-select: text;
    -webkit-user-select: text;
}

.cover-row {
    flex-direction: column;
    align-items: stretch;
    gap: 0;
    padding-bottom: 14px;

    & .meta {
        flex: none;
        min-height: 50px;
        justify-content: center;
    }
    & .covers {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        padding: 2px 2px 0;
    }
    & .cover {
        position: relative;
        width: 64px;
        height: 64px;
        display: flex;
        justify-content: center;
        align-items: center;
        border-radius: 9px;
        background: color-mix(in srgb, currentColor 10%, transparent);
        transition: var(--transition) background;

        &:disabled {
            opacity: var(--disabled-opacity);
        }
        &:not(:disabled):hover {
            background: color-mix(in srgb, currentColor 15%, transparent);
        }
        &.selected {
            outline: 2px solid var(--accent-bg-color);
            outline-offset: 2px;
        }

        & img {
            width: 100%;
            height: 100%;
            border-radius: 9px;
            object-fit: cover;
        }
        & .badge {
            position: absolute;
            right: -5px;
            bottom: -5px;
            width: 20px;
            height: 20px;
            display: flex;
            justify-content: center;
            align-items: center;
            border-radius: 50%;
            background: var(--accent-bg-color);
            color: var(--accent-fg-color);
        }
    }
}
</style>
