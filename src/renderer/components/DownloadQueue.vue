<template>
    <AppStatusPage
        v-if="groups.length === 0"
        icon="folder-download"
        title="No Downloads"
        description="Add a soundtrack to start downloading"
    >
        <button
            class="suggested pill"
            @click="emit('add')"
        >
            Add Soundtrack…
        </button>
    </AppStatusPage>
    <Wrapper v-else>
        <AppGroup
            v-for="group in groups"
            :key="group.id"
            :title="group.title"
            :description="describe(group)"
        >
            <AppList>
                <AppListQueueItemRow
                    v-for="item in group.items"
                    :key="item.id"
                    :queue-item="item"
                />
            </AppList>
        </AppGroup>
    </Wrapper>
</template>

<script setup>
import Wrapper from '@/components/Wrapper.vue';
import AppGroup from '@/components/AppGroup.vue';
import AppList from '@/components/AppList.vue';
import AppListQueueItemRow from '@/components/AppListQueueItemRow.vue';
import AppStatusPage from '@/components/AppStatusPage.vue';
import { useQueue } from '@/lib/queue';

const emit = defineEmits(['add']);

const { groups } = useQueue();

const describe = (group) => {
    const done = group.items.filter((item) => item.state === 'done').length;
    return `${done} of ${group.items.length} ${group.items.length === 1 ? 'song' : 'songs'} downloaded`;
};
</script>
