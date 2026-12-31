<template>
    <AppDialog
        ref="dialog"
        :header="true"
        :title="page?.title"
        label="About KHID"
        :width="360"
        :close-button="true"
        @close="page = null"
    >
        <template
            v-if="page"
            #leftActions
        >
            <button
                class="flat icon-button"
                v-tooltip="'Back'"
                @click="page = null"
            >
                <AppIcon name="go-previous" />
            </button>
        </template>

        <div
            v-if="!page"
            class="about"
        >
            <img
                :src="iconUrl"
                alt=""
                width="128"
                height="128"
            />
            <h1 class="title-1">KHID</h1>
            <p>{{ DEVELOPER }}</p>
            <span class="version">{{ version }}</span>
        </div>
        <Wrapper v-if="!page">
            <AppList>
                <AppListRow
                    v-for="link in LINKS"
                    :key="link.url"
                    tag="button"
                    :title="link.title"
                    @click="openExternal(link.url)"
                >
                    <AppIcon
                        class="dim"
                        name="external-link"
                    />
                </AppListRow>
            </AppList>
            <AppList>
                <AppListRow
                    v-for="item in PAGES"
                    :key="item.title"
                    tag="button"
                    :title="item.title"
                    @click="page = item"
                >
                    <AppIcon
                        class="dim"
                        name="go-next"
                    />
                </AppListRow>
            </AppList>
        </Wrapper>

        <Wrapper v-if="page">
            <AppGroup
                v-for="group in page.groups"
                :key="group.title"
                :title="group.title"
            >
                <AppList>
                    <AppListRow
                        v-for="row in group.rows"
                        :key="row.title"
                        :tag="row.url ? 'button' : 'div'"
                        :title="row.title"
                        :subtitle="row.subtitle"
                        @click="row.url && openExternal(row.url)"
                    >
                        <AppIcon
                            v-if="row.url"
                            class="dim"
                            name="external-link"
                        />
                    </AppListRow>
                </AppList>
            </AppGroup>
        </Wrapper>
    </AppDialog>
</template>

<script setup>
import { ref } from 'vue';
import iconUrl from '../../../build/icon.svg';
import AppDialog from '@/components/AppDialog.vue';
import AppGroup from '@/components/AppGroup.vue';
import AppIcon from '@/components/AppIcon.vue';
import AppList from '@/components/AppList.vue';
import AppListRow from '@/components/AppListRow.vue';
import Wrapper from '@/components/Wrapper.vue';

const DEVELOPER = 'LauraWebdev';
const GITHUB_URL = 'https://github.com/LauraWebdev/KHID';
const LINKS = [
    { title: 'Website', url: GITHUB_URL },
    { title: 'Report an Issue', url: `${GITHUB_URL}/issues` },
];
const PAGES = [
    {
        title: 'Credits',
        groups: [
            { title: 'Code by', rows: [{ title: DEVELOPER }] },
            { title: 'Icons by', rows: [{ title: 'GNOME Project', url: 'https://www.gnome.org' }] },
        ],
    },
    {
        title: 'Legal',
        groups: [
            {
                title: 'Third-Party Work',
                rows: [
                    { title: 'Adwaita Icon Theme', subtitle: 'GNOME Project, CC BY-SA 3.0', url: 'https://creativecommons.org/licenses/by-sa/3.0/' },
                    { title: 'Inter', subtitle: 'The Inter Project Authors, SIL Open Font License 1.1', url: 'https://openfontlicense.org' },
                    { title: 'Electron', subtitle: 'Electron contributors, MIT License', url: 'https://www.electronjs.org' },
                    { title: 'Vue', subtitle: 'Evan You, MIT License', url: 'https://vuejs.org' },
                    { title: 'node-id3', subtitle: 'Jan Metzger, MIT License', url: 'https://github.com/Zazama/node-id3' },
                    { title: 'metaflac-js', subtitle: 'ishowshao, ISC License', url: 'https://github.com/ishowshao/metaflac-js' },
                ],
            },
        ],
    },
];

const dialog = ref(null);
const version = ref('');
const page = ref(null);

const openExternal = (url) => window.khid.openExternal(url);

const open = async () => {
    try {
        version.value = (await window.khid.getAppInfo()).version;
    } catch (error) {
        console.error(error);
    }
    dialog.value.openDialog();
};

defineExpose({
    open,
});
</script>

<style lang="scss" scoped>
.about {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 0 12px 6px;
    text-align: center;

    & .version {
        margin-top: 6px;
        padding: 6px 18px;
        border-radius: 9999px;
        background: color-mix(in srgb, var(--accent-color) 15%, transparent);
        color: var(--accent-color);
        font-weight: 700;
        user-select: text;
        -webkit-user-select: text;
    }
}
</style>
