import { ref, computed } from 'vue';
import settlementService from '@/services/settlementService';
import { showAlert } from '@/utils/alert';

export function useSettlements(currentUserRef) {
    const loading = ref(true);
    const submitting = ref(false);
    const error = ref(null);
    const settlingId = ref(null);

    // State from Backend
    const rawIOwe = ref([]);
    const rawOwedToMe = ref([]);
    const rawHistory = ref([]);
    const apiSummary = ref({
        i_owe: { KHR: 0, USD: 0 },
        owed_to_me: { KHR: 0, USD: 0 },
    });

    // Pagination State
    const pagination = ref({
        current_page: 1,
        per_page: 15,
        total: 0,
        last_page: 1,
    });

    // Filter Tabs & Search State
    const activeTab = ref('pending'); // 'pending' | 'owed_to_me' | 'i_owe' | 'paid'
    const searchQuery = ref('');

    const cleanId = (val) => {
        if (!val) return '';
        if (typeof val === 'object') {
            return String(val.$oid || val._id || val.id || '').trim();
        }
        return String(val).trim();
    };

    const extractValidExpenseId = (item) => {
        const raw = item?.expense_id || item?.expense?.id || item?.expense?._id || (Array.isArray(item?.expense_ids) ? item.expense_ids[0] : null);
        const cleaned = cleanId(raw);
        return /^[a-f\d]{24}$/i.test(cleaned) ? cleaned : null;
    };

    const resolveUserObj = (entity, fallbackId = '') => {
        const obj = Array.isArray(entity) ? entity[0] : entity;
        if (!obj) {
            return {
                id: cleanId(fallbackId),
                username: 'សមាជិក',
            };
        }
        return {
            id: cleanId(obj._id || obj.id || fallbackId),
            username: obj.username || obj.name || 'សមាជិក',
            email: obj.email || '',
        };
    };

    const resolveGroupObj = (entity) => {
        const obj = Array.isArray(entity) ? entity[0] : entity;
        return obj || null;
    };

    /**
     * Transform pending debts (i_owe + owed_to_me) to UI format
     */
    const pendingItems = computed(() => {
        const meId = cleanId(currentUserRef?.value?.id || currentUserRef?.value?._id);
        const meName = currentUserRef?.value?.username || currentUserRef?.value?.name || 'ខ្ញុំ';
        const meObj = { id: meId, username: meName };

        const list = [];

        // who owed to me
        for (const item of rawOwedToMe.value) {
            const otherUser = resolveUserObj(item.user, item.user_id);
            const groupObj = resolveGroupObj(item.group);
            const gid = cleanId(item.group_id);
            const expId = extractValidExpenseId(item);

            list.push({
                id: `owed_${otherUser.id}_${gid || 'personal'}_${item.currency}_${expId || 'all'}`,
                is_debt_summary: true,
                direction: 'owed_to_me',
                from_user: otherUser,
                to_user: meObj,
                payer_id: otherUser.id,
                receiver_id: meId,
                group_id: gid || null,
                expense_id: expId,
                scope: gid ? 'group' : 'personal',
                context_name: gid ? groupObj?.name || 'ចំណាយក្រុម' : 'ផ្ទាល់ខ្លួន',
                note: 'សមតុល្យសរុបត្រូវទូទាត់',
                amount: Number(item.amount || 0),
                currency: String(item.currency || 'KHR').toUpperCase(),
                status: 'pending',
                created_at: new Date().toISOString(),
                paid_at: null,
            });
        }

        // I owe to others
        for (const item of rawIOwe.value) {
            const otherUser = resolveUserObj(item.user, item.user_id);
            const groupObj = resolveGroupObj(item.group);
            const gid = cleanId(item.group_id);
            const expId = extractValidExpenseId(item);

            list.push({
                id: `owe_${otherUser.id}_${gid || 'personal'}_${item.currency}_${expId || 'all'}`,
                is_debt_summary: true,
                direction: 'i_owe',
                from_user: meObj,
                to_user: otherUser,
                payer_id: meId,
                receiver_id: otherUser.id,
                group_id: gid || null,
                expense_id: expId,
                scope: gid ? 'group' : 'personal',
                context_name: gid ? groupObj?.name || 'ចំណាយក្រុម' : 'ផ្ទាល់ខ្លួន',
                note: 'សមតុល្យសរុបត្រូវសង',
                amount: Number(item.amount || 0),
                currency: String(item.currency || 'KHR').toUpperCase(),
                status: 'pending',
                created_at: new Date().toISOString(),
                paid_at: null,
            });
        }

        return list;
    });

    /**
     * Transform settlement history from backend (COMPLETED / PENDING / REJECTED)
     */
    const historyItems = computed(() => {
        const meId = cleanId(currentUserRef?.value?.id || currentUserRef?.value?._id);

        return rawHistory.value.map((stl) => {
            const payer = resolveUserObj(stl.payer, stl.payer_id);
            const receiver = resolveUserObj(stl.receiver, stl.receiver_id);
            const groupObj = resolveGroupObj(stl.group);
            const gid = cleanId(stl.group_id);
            const rawStatus = String(stl.status || 'COMPLETED').toUpperCase();
            const direction = receiver.id === meId ? 'owed_to_me' : 'i_owe';

            return {
                id: cleanId(stl._id || stl.id),
                raw_id: cleanId(stl._id || stl.id),
                direction,
                from_user: payer,
                to_user: receiver,
                payer_id: payer.id,
                receiver_id: receiver.id,
                group_id: gid || null,
                wallet_id: cleanId(stl.wallet_id) || null,
                expense_id: extractValidExpenseId(stl),
                settlement_type: stl.settlement_type || 'DEBT_PAYMENT',
                scope: gid ? 'group' : 'personal',
                context_name: gid ? groupObj?.name || 'ចំណាយក្រុម' : 'ផ្ទាល់ខ្លួន',
                note: stl.settlement_type === 'GROUP_SETTLEMENT' ? 'ទូទាត់សងតាមកាបូបរួម' : 'ប្រតិបត្តិការទូទាត់',
                amount: Number(stl.amount || 0),
                currency: String(stl.currency || 'KHR').toUpperCase(),
                status: rawStatus === 'COMPLETED' ? 'paid' : rawStatus.toLowerCase(),
                created_at: stl.created_at,
                paid_at: stl.settled_at || stl.updated_at || stl.created_at,
            };
        });
    });

    /**
     * Calculate totals for Tabs and Summary Cards
     */
    const stats = computed(() => {
        const owedToMeItems = pendingItems.value.filter((s) => s.direction === 'owed_to_me');
        const iOweItems = pendingItems.value.filter((s) => s.direction === 'i_owe');
        const paidHistory = historyItems.value.filter((s) => s.status === 'paid');

        const totalOwedToMe = owedToMeItems.reduce((sum, s) => sum + s.amount, 0);
        const totalIOwe = iOweItems.reduce((sum, s) => sum + s.amount, 0);

        return {
            totalOwedToMe,
            totalIOwe,
            netBalance: totalOwedToMe - totalIOwe,
            apiSummary: apiSummary.value,
            pendingCount: pendingItems.value.length,
            owedToMeCount: owedToMeItems.length,
            iOweCount: iOweItems.length,
            paidCount: Math.max(paidHistory.length, pagination.value.total),
        };
    });

    /**
     * Filter list by activeTab and searchQuery
     */
    const filteredSettlements = computed(() => {
        const sourceList = activeTab.value === 'paid' ? historyItems.value.filter((s) => s.status === 'paid') : pendingItems.value;

        return sourceList.filter((item) => {
            let matchesTab = true;
            if (activeTab.value === 'owed_to_me') {
                matchesTab = item.direction === 'owed_to_me';
            } else if (activeTab.value === 'i_owe') {
                matchesTab = item.direction === 'i_owe';
            }

            const q = searchQuery.value.trim().toLowerCase();
            const matchesSearch =
                !q ||
                item.from_user.username.toLowerCase().includes(q) ||
                item.to_user.username.toLowerCase().includes(q) ||
                item.context_name.toLowerCase().includes(q) ||
                (item.note && item.note.toLowerCase().includes(q));

            return matchesTab && matchesSearch;
        });
    });

    /**
     * Fetch data from Backend API
     */
    const fetchSettlements = async (params = {}) => {
        loading.value = true;
        error.value = null;

        try {
            const response = await settlementService.getAll({
                page: params.page ?? pagination.value.current_page,
                per_page: params.per_page ?? pagination.value.per_page,
                status: 'COMPLETED',
                ...params,
            });

            const payload = response.data?.data || {};

            if (payload.summary) {
                apiSummary.value = payload.summary;
            }
            if (Array.isArray(payload.i_owe)) {
                rawIOwe.value = payload.i_owe;
            }
            if (Array.isArray(payload.owed_to_me)) {
                rawOwedToMe.value = payload.owed_to_me;
            }

            rawHistory.value = Array.isArray(payload.data) ? payload.data : [];
            pagination.value = {
                current_page: payload.current_page || 1,
                per_page: payload.per_page || 15,
                total: payload.total || 0,
                last_page: payload.last_page || 1,
            };
        } catch (err) {
            error.value = err.response?.data?.message || 'មានបញ្ហាក្នុងការទាញយកទិន្នន័យការទូទាត់សង!';
        } finally {
            loading.value = false;
        }
    };

    /**
     * Mark as paid -> save Settlement with expense_id & mark Expense is_settled = true
     */
    const markAsPaid = async (item) => {
        if (submitting.value) return false;
        submitting.value = true;
        settlingId.value = item.id;

        try {
            const validExpenseId = extractValidExpenseId(item);
            const groupId = item.group_id ? cleanId(item.group_id) : null;

            await settlementService.create({
                group_id: groupId,
                wallet_id: null,
                payer_id: cleanId(item.payer_id),
                receiver_id: cleanId(item.receiver_id),
                expense_id: validExpenseId,
                settlement_type: groupId ? 'GROUP_SETTLEMENT' : 'DEBT_PAYMENT',
                currency: item.currency || 'KHR',
                amount: item.amount,
            });

            showAlert.toastSuccess('បានកត់ត្រាការទូទាត់សងរួចរាល់!');
            await fetchSettlements({ page: 1 });
            return true;
        } catch (err) {
            const msg = err.response?.data?.message || 'មិនអាចរក្សាទុកការទូទាត់សងបានទេ!';
            if (typeof showAlert.toastError === 'function') {
                showAlert.toastError(msg);
            } else {
                showAlert.error?.({ title: 'បរាជ័យ', text: msg });
            }
            return false;
        } finally {
            submitting.value = false;
            settlingId.value = null;
        }
    };

    return {
        loading,
        submitting,
        settlingId,
        error,
        stats,
        activeTab,
        searchQuery,
        pagination,
        filteredSettlements,
        fetchSettlements,
        markAsPaid,
    };
}
