<script setup>
import { onMounted } from "vue";
import { useRouter } from "vue-router";
import { Users, PlusCircle, ChevronLeft, ChevronRight } from "lucide-vue-next";
import { useGroups } from "@/composables/useGroups";
import BaseCard from "@/components/common/BaseCard.vue";
import BaseButton from "@/components/common/BaseButton.vue";
import GroupFilterBar from "@/components/groups/GroupFilterBar.vue";
import GroupCard from "@/components/groups/GroupCard.vue";
import GroupFormModal from "@/components/groups/GroupFormModal.vue";
import GroupSkeleton from "@/components/groups/GroupSkeleton.vue";

const router = useRouter();
const {
    groups,
    availableUsers,
    loading,
    submitting,
    pagination,
    filters,
    isFormModalOpen,
    editingGroup,
    fetchGroups,
    openCreateModal,
    openEditModal,
    closeFormModal,
    handleSaveGroup,
    handleDeleteGroup,
} = useGroups();

const goToGroupDetail = (group) => {
    if (!group?.id) return;
    router.push({
        name: "group-detail",
        params: { id: group.id },
    });
};

onMounted(() => {
    fetchGroups(1);
});
</script>

<template>
    <div class="space-y-6">
        <!-- Search, Filter & Create Group -->
        <GroupFilterBar
            v-model:search="filters.search"
            v-model:role="filters.role"
            :total="pagination.total"
            @search="fetchGroups(1)"
            @create="openCreateModal"
        />

        <!-- Skeleton Loading -->
        <GroupSkeleton v-if="loading" />

        <!-- List of Groups -->
        <template v-else-if="groups.length > 0">
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <GroupCard
                    v-for="group in groups"
                    :key="group.id"
                    :group="group"
                    @view="goToGroupDetail"
                    @edit="openEditModal"
                    @delete="handleDeleteGroup"
                />
            </div>

            <!-- Pagination -->
            <div
                v-if="pagination.last_page > 1"
                class="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3"
            >
                <p class="text-xs text-slate-500">
                    ទំព័រទី
                    <span class="font-semibold text-slate-800">{{
                        pagination.current_page
                    }}</span>
                    នៃ
                    <span class="font-semibold text-slate-800">{{
                        pagination.last_page
                    }}</span>
                </p>

                <div class="flex items-center gap-1.5">
                    <BaseButton
                        variant="secondary"
                        size="sm"
                        :disabled="pagination.current_page <= 1"
                        @click="fetchGroups(pagination.current_page - 1)"
                    >
                        <ChevronLeft class="h-4 w-4" />
                    </BaseButton>
                    <BaseButton
                        variant="secondary"
                        size="sm"
                        :disabled="
                            pagination.current_page >= pagination.last_page
                        "
                        @click="fetchGroups(pagination.current_page + 1)"
                    >
                        <ChevronRight class="h-4 w-4" />
                    </BaseButton>
                </div>
            </div>
        </template>

        <!-- Empty State -->
        <BaseCard v-else>
            <div
                class="flex flex-col items-center justify-center py-12 text-center"
            >
                <div
                    class="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600"
                >
                    <Users class="h-6 w-6" />
                </div>
                <h3 class="mt-3 text-sm font-bold text-slate-900">
                    មិនទាន់មានក្រុមណាមួយនៅឡើយទេ
                </h3>
                <p class="mt-1 max-w-sm text-xs text-slate-500">
                    បង្កើតក្រុមថ្មី ដើម្បីចាប់ផ្តើមកត់ត្រា
                    និងបែងចែកការចំណាយរួមគ្នាជាមួយមិត្តភក្តិ ឬក្រុមការងារ។
                </p>
                <BaseButton
                    class="mt-4"
                    variant="primary"
                    :icon="PlusCircle"
                    @click="openCreateModal"
                >
                    បង្កើតក្រុមដំបូង
                </BaseButton>
            </div>
        </BaseCard>

        <!-- Modal Create / Edit Group -->
        <GroupFormModal
            :is-open="isFormModalOpen"
            :editing-group="editingGroup"
            :available-users="availableUsers"
            :submitting="submitting"
            @close="closeFormModal"
            @submit="handleSaveGroup"
        />
    </div>
</template>
