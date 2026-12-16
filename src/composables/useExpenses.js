import { ref, computed, watch } from 'vue';
import expenseService from '@/services/expenseService';
import groupService from '@/services/groupService';
import walletService from '@/services/walletService';
import userService from '@/services/userService';
import { showAlert } from '@/utils/alert';
import { formatNumber } from '@/utils/formatters';

export function useExpenses() {
    const expenses = ref([]);
    const myGroups = ref([]);
    const allUsers = ref([]);
    const groupWalletsMap = ref({});

    const loading = ref(false);
    const submitting = ref(false);
    const deletingId = ref(null);
    const settlingId = ref(null);

    // Filter States
    const activeScope = ref('all'); // "all" | "group" | "personal"
    const searchQuery = ref('');
    const relationFilter = ref('ALL'); // "ALL" | "WALLET_PAID" | "OWED_TO_YOU" | "YOU_OWE" | "PERSONAL"
    const settleFilter = ref('ALL'); // "ALL" | "SETTLED" | "UNSETTLED"

    // Modal States
    const isFormModalOpen = ref(false);
    const editingExpense = ref(null);

    let searchDebounceTimer = null;

    // Fetch expenses from backend by scope and search
    const fetchExpenses = async () => {
        loading.value = true;
        try {
            const params = {};
            if (activeScope.value === 'group' || activeScope.value === 'personal') {
                params.scope = activeScope.value;
            }
            if (searchQuery.value.trim() !== '') {
                params.search = searchQuery.value.trim();
            }

            const res = await expenseService.getExpenses(params);
            expenses.value = res.data?.data || [];
        } catch (err) {
            expenses.value = [];
            showAlert.toastError(err.response?.data?.message || 'មិនអាចទាញយកទិន្នន័យចំណាយបានទេ!');
        } finally {
            loading.value = false;
        }
    };

    const fetchAllUsers = async () => {
        try {
            const res = await userService.getUsers({ per_page: 200 });
            const raw = res.data?.data?.data || res.data?.data || [];
            allUsers.value = Array.isArray(raw) ? raw : [];
        } catch {
            allUsers.value = [];
        }
    };

    const fetchMyGroups = async () => {
        try {
            const res = await groupService.getGroups({ per_page: 100 });
            const raw = res.data?.data?.data || res.data?.data || [];
            myGroups.value = Array.isArray(raw) ? raw : [];
        } catch {
            myGroups.value = [];
        }
    };

    const fetchWalletForGroup = async (groupId, force = false) => {
        const gid = String(groupId || '');
        if (!gid) return null;

        if (!force && gid in groupWalletsMap.value) {
            return groupWalletsMap.value[gid];
        }

        try {
            const listRes = await walletService.getWalletsByGroup(gid);
            const items = listRes.data?.data?.data || [];
            if (items.length === 0) {
                groupWalletsMap.value[gid] = null;
                return null;
            }

            const walletId = items[0]?.id;
            if (walletId) {
                const detailRes = await walletService.getWalletById(walletId);
                const fullWallet = detailRes.data?.data || items[0];
                groupWalletsMap.value[gid] = fullWallet;
                return fullWallet;
            }

            groupWalletsMap.value[gid] = items[0];
            return items[0];
        } catch {
            groupWalletsMap.value[gid] = null;
            return null;
        }
    };

    // Change scope tab
    const setScope = (scope) => {
        if (activeScope.value === scope) return;
        activeScope.value = scope;
        relationFilter.value = 'ALL';
    };

    watch(activeScope, () => {
        fetchExpenses();
    });

    // Debounce search by server
    watch(searchQuery, () => {
        clearTimeout(searchDebounceTimer);
        searchDebounceTimer = setTimeout(() => {
            fetchExpenses();
        }, 350);
    });

    // Filter expenses by relation and settle status
    const filteredExpenses = computed(() => {
        return expenses.value.filter((item) => {
            if (relationFilter.value !== 'ALL' && item.relation_type !== relationFilter.value) {
                return false;
            }

            if (settleFilter.value === 'SETTLED' && !item.is_settled) {
                return false;
            }
            if (settleFilter.value === 'UNSETTLED' && item.is_settled) {
                return false;
            }

            return true;
        });
    });

    // Calculate summary stats (total, wallet paid, owed to you, you owe)
    const summaryStats = computed(() => {
        let totalAmount = 0;
        let walletPaidAmount = 0;
        let owedToYouAmount = 0;
        let youOweAmount = 0;

        for (const exp of filteredExpenses.value) {
            const total = Number(exp.total_amount || 0);
            const relAmt = Number(exp.relation_amount || 0);
            totalAmount += total;

            if (exp.relation_type === 'WALLET_PAID') {
                walletPaidAmount += total;
            } else if (exp.relation_type === 'OWED_TO_YOU' && !exp.is_settled) {
                owedToYouAmount += relAmt;
            } else if (exp.relation_type === 'YOU_OWE' && !exp.is_settled) {
                youOweAmount += relAmt;
            }
        }

        return {
            count: filteredExpenses.value.length,
            totalAmount: Number(totalAmount.toFixed(2)),
            walletPaidAmount: Number(walletPaidAmount.toFixed(2)),
            owedToYouAmount: Number(owedToYouAmount.toFixed(2)),
            youOweAmount: Number(youOweAmount.toFixed(2)),
        };
    });

    const openCreateModal = async () => {
        editingExpense.value = null;
        if (myGroups.value.length === 0) {
            await fetchMyGroups();
        }
        isFormModalOpen.value = true;
    };

    const openEditModal = async (expense) => {
        if (!expense?.is_wallet_paid && expense?.is_settled) {
            showAlert.toastError('ប្រតិបត្តិការដែលបានទូទាត់សងរួចហើយ (Settled) មិនអាចកែប្រែបានទេ!');
            return;
        }

        editingExpense.value = expense;
        await Promise.all([
            myGroups.value.length === 0 ? fetchMyGroups() : Promise.resolve(),
            allUsers.value.length === 0 ? fetchAllUsers() : Promise.resolve(),
            expense?.group_id ? fetchWalletForGroup(expense.group_id, true) : Promise.resolve(),
        ]);
        isFormModalOpen.value = true;
    };

    const closeFormModal = () => {
        isFormModalOpen.value = false;
        editingExpense.value = null;
    };

    const handleSaveExpense = async (payload) => {
        submitting.value = true;
        try {
            const isEditing = Boolean(editingExpense.value?.id);
            const response = isEditing
                ? await expenseService.updateExpense(editingExpense.value.id, payload)
                : await expenseService.createExpense(payload);

            const targetGroupId = payload.group_id || editingExpense.value?.group_id;
            if (targetGroupId) {
                await fetchWalletForGroup(targetGroupId, true);
            }

            closeFormModal();
            await fetchExpenses();

            showAlert.toastSuccess(response.data?.message || (isEditing ? 'បានកែប្រែកំណត់ត្រាចំណាយដោយជោគជ័យ!' : 'បានបង្កើតកំណត់ត្រាចំណាយដោយជោគជ័យ!'));
        } catch (err) {
            showAlert.toastError(err.response?.data?.message || 'មានបញ្ហាក្នុងការរក្សាទុកកំណត់ត្រាចំណាយ!');
        } finally {
            submitting.value = false;
        }
    };

    const handleDeleteExpense = async (expense) => {
        if (!expense?.id) return;

        if (expense.is_settled) {
            showAlert.toastError('ប្រតិបត្តិការដែលបានទូទាត់សងរួចហើយ (Settled) មិនអាចលុបបានទេ!');
            return;
        }

        const confirmed = await showAlert.confirm({
            title: 'លុបកំណត់ត្រាចំណាយនេះ?',
            text: `តើអ្នកពិតជាចង់លុបចំណាយ "${expense.description}" (${formatNumber(expense.total_amount)}) មែនទេ?`,
            confirmButtonText: 'បាទ/ចាស លុប',
            cancelButtonText: 'បោះបង់',
        });

        if (!confirmed) return;

        deletingId.value = expense.id;
        try {
            const response = await expenseService.deleteExpense(expense.id);
            await fetchExpenses();

            showAlert.toastSuccess(response.data?.message || 'បានលុបកំណត់ត្រាចំណាយដោយជោគជ័យ!');
        } catch (err) {
            showAlert.toastError(err.response?.data?.message || 'មិនអាចលុបកំណត់ត្រាចំណាយនេះបានទេ!');
        } finally {
            deletingId.value = null;
        }
    };

    const handleToggleSettle = async (expense) => {
        if (!expense?.id || expense.is_wallet_paid) return;

        if (!expense.is_settled) {
            const confirmed = await showAlert.confirm({
                title: 'បញ្ជាក់ការទូទាត់សង (Settle)?',
                text: 'ចំណាំ៖ នៅពេលប្រតិបត្តិការត្រូវបានទូទាត់រួចហើយ (Settled) អ្នកនឹងមិនអាចកែប្រែ ឬលុបប្រតិបត្តិការនេះបានទៀតទេ។',
                confirmButtonText: 'បាទ/ចាស ទូទាត់រួច',
                cancelButtonText: 'បោះបង់',
            });
            if (!confirmed) return;
        }

        settlingId.value = expense.id;
        try {
            const response = await expenseService.toggleSettle(expense.id);
            await fetchExpenses();

            showAlert.toastSuccess(response.data?.message || 'បានធ្វើបច្ចុប្បន្នភាពស្ថានភាពទូទាត់!');
        } catch (err) {
            showAlert.toastError(err.response?.data?.message || 'មិនអាចផ្លាស់ប្តូរស្ថានភាពទូទាត់បានទេ!');
        } finally {
            settlingId.value = null;
        }
    };

    return {
        expenses,
        myGroups,
        allUsers,
        groupWalletsMap,
        loading,
        submitting,
        deletingId,
        settlingId,
        activeScope,
        searchQuery,
        relationFilter,
        settleFilter,
        filteredExpenses,
        summaryStats,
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
    };
}
