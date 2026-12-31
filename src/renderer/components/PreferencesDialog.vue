<template>
    <AppDialog
        ref="dialog"
        :header="true"
        title="Preferences"
        :width="560"
        :close-button="true"
    >
        <Wrapper class="preferences">
            <AppGroup title="Downloads">
                <AppList>
                    <AppListRow
                        title="Default Output Folder"
                        :subtitle="settingOutputDefaultPath || 'Not set'"
                    >
                        <button
                            class="flat icon-button"
                            v-tooltip="'Choose Folder'"
                            :disabled="saving"
                            @click="handleSelectOutputPath"
                        >
                            <AppIcon name="folder" />
                        </button>
                    </AppListRow>
                </AppList>
            </AppGroup>
        </Wrapper>
    </AppDialog>
</template>

<script setup>
import { ref } from 'vue';
import AppDialog from '@/components/AppDialog.vue';
import AppGroup from '@/components/AppGroup.vue';
import AppIcon from '@/components/AppIcon.vue';
import AppList from '@/components/AppList.vue';
import AppListRow from '@/components/AppListRow.vue';
import Wrapper from '@/components/Wrapper.vue';

const dialog = ref(null);
const saving = ref(false);
const settingOutputDefaultPath = ref('');

const open = async () => {
    try {
        const settings = await window.khid.getSettings();
        settingOutputDefaultPath.value = settings['output.defaultPath'] ?? '';
    } catch (error) {
        console.error(error);
    }
    dialog.value.openDialog();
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

defineExpose({
    open,
});
</script>

<style lang="scss" scoped>
.preferences {
    min-height: 320px;
}
</style>
