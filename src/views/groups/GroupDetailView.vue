<script setup>
import { onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Receipt, Users, Wallet } from 'lucide-vue-next';
import { useGroupDetail } from '@/composables/useGroupDetail';
import GroupDetailHeader from '@/components/groups/details/GroupDetailHeader.vue';
import GroupMembersTab from '@/components/groups/details/GroupMembersTab.vue';
import GroupWalletTab from '@/components/groups/details/GroupWalletTab.vue';
import GroupExpenseTab from '@/components/groups/details/GroupExpenseTab.vue';
import GroupFormModal from '@/components/groups/GroupFormModal.vue';

const route = useRoute();
const router = useRouter();
const groupId = String(route.params.id || '');

const {
    group,
    availableUsers,
    loading,
    loadingUsers,
    updatingMembers,
    submittingEdit,
    activeTab,
    isEditModalOpen,
    canManage,
    isCreator,
    fetchGroupDetail,
    fetchAvailableUsers,
    handleAddMembers,
    handleRemoveMember,
    handleUpdateGroupInfo,
    handleDeleteGroup,
} = useGroupDetail(groupId);

const tabs = [
    { key: 'expenses', label: 'ប្រតិបត្តិការចំណាយ', icon: Receipt },
    { key: 'members', label: 'សមាជិក', icon: Users },
    { key: 'wallet', label: 'Wallet', icon: Wallet },
];

const openEditModal = async () => {
    await fetchAvailableUsers();
    isEditModalOpen.value = true;
};

onMounted(async () => {
    await fetchGroupDetail();
    if (canManage.value) {
        fetchAvailableUsers();
    }
});
</script>

<template>
    <div class="space-y-6">
        <!-- Skeleton Loading -->
        <div v-if="loading" class="animate-pulse space-y-4">
            <div class="h-32 rounded-2xl bg-slate-200/70"></div>
            <div class="h-12 w-80 rounded-xl bg-slate-200/70"></div>
            <div class="h-64 rounded-2xl bg-slate-200/70"></div>
        </div>

        <template v-else-if="group">
            <!-- Group Info & Actions (Edit/Delete) -->
            <GroupDetailHeader
                :group="group"
                :can-manage="canManage"
                :is-creator="isCreator"
                @back="router.push({ name: 'groups' })"
                @edit="openEditModal"
                @delete="handleDeleteGroup"
            />

            <!-- Navigation Tabs -->
            <div class="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-px">
                <button
                    v-for="tab in tabs"
                    :key="tab.key"
                    type="button"
                    @click="activeTab = tab.key"
                    :class="[
                        'inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-bold transition-all cursor-pointer',
                        activeTab === tab.key
                            ? 'border-emerald-600 text-emerald-700'
                            : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800',
                    ]"
                >
                    <component :is="tab.icon" class="h-4 w-4" />
                    <span>{{ tab.label }}</span>
                    <span v-if="tab.key === 'members'" class="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {{ group.members_count || 0 }}
                    </span>
                </button>
            </div>

            <!-- Tab 1: Expenses (Placeholder for future) -->
            <GroupExpenseTab v-if="activeTab === 'expenses'" :group-id="groupId" />

            <!-- Tab 2: Members (Add / Remove) -->
            <GroupMembersTab
                v-else-if="activeTab === 'members'"
                :group="group"
                :available-users="availableUsers"
                :can-manage="canManage"
                :loading-users="loadingUsers"
                :updating="updatingMembers"
                @add-members="handleAddMembers"
                @remove-member="handleRemoveMember"
            />

            <!-- Tab 3: Wallet -->
            <GroupWalletTab v-else-if="activeTab === 'wallet'" :group-id="group.id" :members="group.members || []" :can-manage="canManage" />

            <!-- Modal Edit Group Info -->
            <GroupFormModal
                :is-open="isEditModalOpen"
                :editing-group="group"
                :available-users="availableUsers"
                :submitting="submittingEdit"
                :loading-users="loadingUsers"
                @close="isEditModalOpen = false"
                @submit="handleUpdateGroupInfo"
            />
        </template>
    </div>
</template>
