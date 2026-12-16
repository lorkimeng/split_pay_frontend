<script setup>
import { computed, onMounted } from 'vue';
import { useAuthStore } from '@/stores/authStore';
import { useExpenses } from '@/composables/useExpenses';
import ExpenseFilterBar from '@/components/expenses/ExpenseFilterBar.vue';
import ExpenseTable from '@/components/expenses/ExpenseTable.vue';
import ExpenseFormModal from '@/components/expenses/ExpenseFormModal.vue';

const authStore = useAuthStore();
const currentUserId = computed(() => String(authStore.user?.id || authStore.user?._id || ''));

const {
    myGroups,
    allUsers,
    groupWalletsMap,
    loading,
    submitting,
    deletingId,
    settlingId,
    activeScope,
    searchQuery,
    filteredExpenses,
    isFormModalOpen,
    editingExpense,
    setScope,
    fetchExpenses,
    fetchAllUsers,
    fetchMyGroups,
    fetchWalletForGroup,
    openCreateModal,
    openEditModal,
    closeFormModal,
    handleSaveExpense,
    handleDeleteExpense,
    handleToggleSettle,
} = useExpenses();

onMounted(() => {
    fetchExpenses();
    fetchMyGroups();
    fetchAllUsers();
});
</script>

<template>
    <div class="space-y-6">
        <!-- Page Header -->
        <!-- <div
            class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
        >
            <div>
                <h1 class="text-xl font-bold text-slate-900">
                    ការគ្រប់គ្រងចំណាយ (Expenses)
                </h1>
                <p class="mt-1 text-xs text-slate-500">
                    តាមដានប្រតិបត្តិការចំណាយទាំងអស់ ក្រុម ផ្ទាល់ខ្លួន
                    កាបូបលុយរួម និងការទូទាត់បំណុល
                </p>
            </div>

            <div class="self-end sm:self-center">
                <BaseButton
                    variant="secondary"
                    size="sm"
                    :icon="RefreshCw"
                    :disabled="loading"
                    @click="fetchExpenses"
                >
                    ផ្ទុកឡើងវិញ
                </BaseButton>
            </div>
        </div> -->

        <!-- ១. Summary Cards -->
        <!-- <ExpenseSummaryCards :stats="summaryStats" /> -->

        <!-- 2. Filter Bar (Scope Tabs, Total Count, Search & Create Button) -->
        <ExpenseFilterBar
            :search="searchQuery"
            :scope="activeScope"
            :total="filteredExpenses.length"
            @update:search="searchQuery = $event"
            @update:scope="setScope"
            @search="fetchExpenses"
            @create="openCreateModal"
        />

        <!-- 3. Expenses Table -->
        <ExpenseTable
            :expenses="filteredExpenses"
            :loading="loading"
            :deleting-id="deletingId"
            :settling-id="settlingId"
            @create="openCreateModal"
            @edit="openEditModal"
            @delete="handleDeleteExpense"
            @toggle-settle="handleToggleSettle"
        />

        <!-- 4. Form Modal -->
        <ExpenseFormModal
            :is-open="isFormModalOpen"
            :expense="editingExpense"
            :groups="myGroups"
            :users="allUsers"
            :wallets-map="groupWalletsMap"
            :default-scope="activeScope"
            :current-user-id="currentUserId"
            :submitting="submitting"
            @close="closeFormModal"
            @request-wallet="(gid) => fetchWalletForGroup(gid, false)"
            @submit="handleSaveExpense"
        />
    </div>
</template>
