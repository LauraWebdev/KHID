<template>
    <Wrapper>
        <div class="settings">
            <AppList>
                <AppListActionRow
                    title="KHInsider Downloader"
                    :subtitle="version ? `Version ${version}` : false"
                >
                    <button @click="handleOpenGitHub">
                        <span>GitHub</span>
                    </button>
                </AppListActionRow>
            </AppList>

            <div v-if="!loading">
                <AppList>
                    <AppListActionRow
                        title="Default output path"
                        :subtitle="settingOutputDefaultPath || false"
                    >
                        <button
                            :disabled="saving"
                            @click="handleSelectOutputPath"
                        >
                            <span class="icon ri-folder-2-fill"></span>
                        </button>
                    </AppListActionRow>
                </AppList>
            </div>
            <div
                v-if="loading"
                class="loading"
            >
                <AppSpinner />
            </div>
        </div>
    </Wrapper>
</template>

<script setup>
import Wrapper from '@/components/Wrapper.vue';
import AppList from '@/components/AppList.vue';
import AppListActionRow from '@/components/AppListActionRow.vue';
import { onMounted, ref } from 'vue';
import AppSpinner from '@/components/AppSpinner.vue';

const GITHUB_URL = 'https://github.com/LauraWebdev/KHID';

const loading = ref(true);
const saving = ref(false);
const version = ref('');
const settingOutputDefaultPath = ref('');

const handleOpenGitHub = () => {
    window.khid.openExternal(GITHUB_URL);
};

const handleSelectOutputPath = async () => {
    const selectedPath = await window.khid.selectOutputPath(settingOutputDefaultPath.value);
    if (!selectedPath) return;

    saving.value = true;
    try {
        await window.khid.setSetting('output.defaultPath', selectedPath);
        settingOutputDefaultPath.value = selectedPath;
    } catch (error) {
        console.error(error);
    }
    saving.value = false;
};

onMounted(async () => {
    try {
        const [appInfo, settings] = await Promise.all([window.khid.getAppInfo(), window.khid.getSettings()]);
        version.value = appInfo.version;
        settingOutputDefaultPath.value = settings['output.defaultPath'] ?? '';
    } catch (error) {
        console.error(error);
    }
    loading.value = false;
});
</script>

<style lang="scss" scoped>
.settings {
    margin: 30px 0;
    display: grid;
    gap: 15px;
}
.loading {
    padding: 30px 0;
    display: flex;
    justify-content: center;
    align-items: center;
}
</style>
