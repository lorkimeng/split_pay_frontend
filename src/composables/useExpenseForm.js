import { reactive, ref, computed, watch } from "vue";
import walletService from "@/services/walletService";
import { showAlert } from "@/utils/alert";

export function useExpenseForm(props, emit) {
    const activeGroupWallet = ref(null);
    const loadingWallet = ref(false);
    const isInitializing = ref(false);

    const cleanId = (val) => {
        if (!val) return "";
        if (typeof val === "object") {
            return String(
                val.id ||
                    val._id?.$oid ||
                    val._id ||
                    val.user_id?.$oid ||
                    val.user_id ||
                    "",
            ).trim();
        }
        return String(val).trim();
    };

    const getTodayDateStr = () => {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    };

    const form = reactive({
        expense_scope: "PERSONAL",
        group_id: "",
        description: "",
        total_amount: "",
        currency: "KHR",
        rate: 0,
        paid_at: getTodayDateStr(),
        payment_source: "PERSONAL",
        paid_by: "",
        split_type: "EQUAL",
        participant_ids: [],
        exact_amounts: {},
    });

    const currencyOptions = [
        { id: "KHR", label: "ប្រាក់រៀល (KHR)", subLabel: "៛ - រូបិយប័ណ្ណជាតិ" },
        { id: "USD", label: "ប្រាក់ដុល្លារ (USD)", subLabel: "$ - US Dollar" },
    ];

    const groupOptions = computed(() =>
        (props.groups || []).map((g) => ({
            id: cleanId(g),
            name: g.name || "ក្រុម",
            subLabel: `សមាជិក ${g.members_count || g.members?.length || 0} នាក់`,
        })),
    );

    const selectedGroupObj = computed(() => {
        if (form.expense_scope !== "GROUP" || !form.group_id) return null;
        return (
            props.groups.find((g) => cleanId(g) === String(form.group_id)) ||
            (cleanId(props.defaultGroup) === String(form.group_id)
                ? props.defaultGroup
                : null)
        );
    });

    const hasSharedWallet = computed(() =>
        Boolean(cleanId(activeGroupWallet.value)),
    );

    const walletStats = computed(() => {
        const w = activeGroupWallet.value;
        if (!w) {
            return { total: 0, spent: 0, remaining: 0, currency: "KHR" };
        }

        const total = Number(w.total_deposited ?? w.total_amount ?? 0);
        const remaining = Number(w.remaining_balance ?? w.balance ?? 0);
        const spent = Math.max(0, total - remaining);

        return {
            total,
            spent,
            remaining,
            currency: w.currency || selectedGroupObj.value?.currency || "KHR",
        };
    });

    const isWalletInsufficient = computed(() => {
        if (!hasSharedWallet.value) return false;
        const expenseAmount = Number(form.total_amount || 0);
        if (expenseAmount <= 0) return walletStats.value.remaining <= 0;
        return expenseAmount > walletStats.value.remaining;
    });

    watch(isWalletInsufficient, (insufficient) => {
        if (
            form.expense_scope === "GROUP" &&
            hasSharedWallet.value &&
            insufficient
        ) {
            form.payment_source = "PERSONAL";
        }
    });

    const resolveWalletForGroup = async (groupId) => {
        const targetId = cleanId(groupId);
        if (!targetId) {
            activeGroupWallet.value = null;
            return;
        }

        // ១. ពិនិត្យមើលថាតើទិន្នន័យក្រុមខ្លួនឯងមានភ្ជាប់ wallet មកជាមួយស្រាប់ឬអត់
        const grp = props.groups.find((g) => cleanId(g) === targetId);
        if (grp?.wallet && cleanId(grp.wallet)) {
            activeGroupWallet.value = grp.wallet;
            return;
        }

        if (
            props.defaultWallet &&
            cleanId(props.defaultWallet.group_id) === targetId
        ) {
            activeGroupWallet.value = props.defaultWallet;
            return;
        }

        loadingWallet.value = true;
        try {
            let res;
            if (typeof walletService.getByGroup === "function") {
                res = await walletService.getByGroup(targetId);
            } else if (typeof walletService.getWalletByGroup === "function") {
                res = await walletService.getWalletByGroup(targetId);
            } else if (typeof walletService.getAll === "function") {
                res = await walletService.getAll({ group_id: targetId });
            } else {
                activeGroupWallet.value = null;
                return;
            }

            // ស្រាយទម្រង់ Response: res.data.data ឬ res.data ឬ Array
            const body = res?.data !== undefined ? res.data : res;
            let candidate = body?.data?.data ?? body?.data ?? body ?? null;

            if (Array.isArray(candidate)) {
                candidate =
                    candidate.find((w) => cleanId(w.group_id) === targetId) ||
                    candidate[0] ||
                    null;
            }

            // បើ API ត្រឡប់មក { wallet: {...} }
            if (candidate?.wallet && typeof candidate.wallet === "object") {
                candidate = candidate.wallet;
            }

            activeGroupWallet.value =
                candidate && cleanId(candidate) ? candidate : null;
        } catch (err) {
            console.error("resolveWalletForGroup error:", err);
            activeGroupWallet.value = null;
        } finally {
            loadingWallet.value = false;
        }
    };

    const availableUsers = computed(() => {
        const source =
            form.expense_scope === "GROUP" && selectedGroupObj.value
                ? selectedGroupObj.value.members || []
                : props.users || [];

        const map = new Map();

        const addUserEntry = (u) => {
            if (!u) return;
            const rawTarget = u.user || u;
            const id = cleanId(
                u.user_id || rawTarget._id || rawTarget.id || rawTarget,
            );
            if (!id) return;

            const fromAll = (props.users || []).find((x) => cleanId(x) === id);
            const existing = map.get(id);

            const resolvedName =
                u.username ||
                u.name ||
                rawTarget.username ||
                rawTarget.name ||
                fromAll?.username ||
                fromAll?.name ||
                existing?.username ||
                (id === cleanId(props.currentUserId) ? "ខ្ញុំ" : "សមាជិក");

            map.set(id, {
                id,
                username: resolvedName,
                email:
                    u.email ||
                    rawTarget.email ||
                    fromAll?.email ||
                    existing?.email ||
                    "",
            });
        };

        // ១. បញ្ចូលសមាជិកពី Group ឬ Users
        for (const u of source) {
            addUserEntry(u);
        }

        // ២. បញ្ចូលអ្នកប្រើពី props.expense (សម្រាប់ Edit Mode ដើម្បីធានាថាស្គាល់ឈ្មោះគ្រប់គ្នាក្នុង splits)
        if (props.expense) {
            if (props.expense.payer) addUserEntry(props.expense.payer);
            (props.expense.splits || []).forEach(addUserEntry);
            (props.expense.splits_detail || []).forEach(addUserEntry);
        }

        // ៣. ធានាថាមានខ្លួនឯងជានិច្ច
        const me = cleanId(props.currentUserId);
        if (me && !map.has(me)) {
            const meObj = (props.users || []).find((x) => cleanId(x) === me);
            map.set(me, {
                id: me,
                username: meObj?.username || meObj?.name || "ខ្ញុំ",
                email: meObj?.email || "",
            });
        }

        return Array.from(map.values());
    });

    const paidByOptions = computed(() => {
        const selectedIds = new Set(
            (form.participant_ids || []).map((id) => cleanId(id)),
        );

        const baseList =
            form.expense_scope === "PERSONAL"
                ? availableUsers.value.filter((u) =>
                      selectedIds.has(cleanId(u.id)),
                  )
                : availableUsers.value;

        return baseList.map((u) => ({
            ...u,
            displayLabel:
                cleanId(u.id) === cleanId(props.currentUserId)
                    ? `${u.username}`
                    : u.username,
        }));
    });

    watch(
        () => (form.participant_ids || []).map((id) => cleanId(id)),
        (newIds) => {
            if (form.expense_scope !== "PERSONAL") return;

            if (newIds.length === 0) {
                form.paid_by = "";
                return;
            }

            const currentPaidBy = cleanId(form.paid_by);
            if (!newIds.includes(currentPaidBy)) {
                const me = cleanId(props.currentUserId);
                form.paid_by = newIds.includes(me) ? me : newIds[0];
            }
        },
        { deep: true },
    );

    const equalSharePerPerson = computed(() => {
        const total = Number(form.total_amount) || 0;
        const count = form.participant_ids.length;
        if (total <= 0 || count === 0) return 0;
        return form.currency === "KHR"
            ? Math.round(total / count)
            : Number((total / count).toFixed(2));
    });

    const exactTotalSum = computed(() =>
        form.participant_ids.reduce(
            (sum, id) => sum + (Number(form.exact_amounts[id]) || 0),
            0,
        ),
    );

    const syncParticipants = () => {
        const me = String(props.currentUserId || "");
        if (form.expense_scope === "GROUP") {
            form.participant_ids = availableUsers.value.map((u) => u.id);
            form.payment_source = hasSharedWallet.value ? "WALLET" : "PERSONAL";
            if (activeGroupWallet.value?.currency) {
                form.currency = activeGroupWallet.value.currency;
            }
        } else {
            form.group_id = "";
            activeGroupWallet.value = null;
            form.payment_source = "PERSONAL";
            form.participant_ids = me ? [me] : [];
        }
        if (
            !form.paid_by ||
            !availableUsers.value.some((u) => u.id === form.paid_by)
        ) {
            form.paid_by = me;
        }
    };

    const submitExpenseForm = () => {
        if (props.submitting) return;

        const total = Number(form.total_amount);
        if (form.expense_scope === "GROUP" && !form.group_id) {
            showAlert.toastError("សូមជ្រើសរើសក្រុមជាមុនសិន!");
            return;
        }
        if (!form.description.trim()) {
            showAlert.toastError("សូមបញ្ចូលបរិយាយចំណាយ!");
            return;
        }
        if (!total || total <= 0) {
            showAlert.toastError("សូមបញ្ចូលចំនួនទឹកប្រាក់ឱ្យបានត្រឹមត្រូវ!");
            return;
        }
        if (form.participant_ids.length === 0) {
            showAlert.toastError("សូមជ្រើសរើសអ្នកពាក់ព័ន្ធយ៉ាងតិច ១ នាក់!");
            return;
        }

        let splits = [];
        if (form.split_type === "EQUAL") {
            const count = form.participant_ids.length;
            if (form.currency === "KHR") {
                const base = Math.floor(total / count);
                const rem = total - base * count;
                splits = form.participant_ids.map((uId, idx) => ({
                    user_id: uId,
                    amount: idx === 0 ? base + rem : base,
                }));
            } else {
                const base = Math.floor((total / count) * 100) / 100;
                const rem = Number((total - base * count).toFixed(2));
                splits = form.participant_ids.map((uId, idx) => ({
                    user_id: uId,
                    amount: idx === 0 ? Number((base + rem).toFixed(2)) : base,
                }));
            }
        } else {
            const tolerance = form.currency === "KHR" ? 1 : 0.01;
            if (Math.abs(exactTotalSum.value - total) > tolerance) {
                showAlert.toastError(
                    `ផលបូកចំណែក (${exactTotalSum.value}) ត្រូវតែស្មើនឹងទឹកប្រាក់សរុប (${total})!`,
                );
                return;
            }
            splits = form.participant_ids.map((uId) => ({
                user_id: uId,
                amount: Number(form.exact_amounts[uId] || 0),
            }));
        }

        const isGroup = form.expense_scope === "GROUP";
        const useWallet =
            isGroup &&
            hasSharedWallet.value &&
            form.payment_source === "WALLET";
        const walletCurrency =
            activeGroupWallet.value?.currency || form.currency;

        const now = new Date();
        const timePart = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
        const paidAtIso = form.paid_at
            ? new Date(`${form.paid_at}T${timePart}`).toISOString()
            : now.toISOString();

        emit("submit", {
            group_id: isGroup ? cleanId(form.group_id) || null : null,
            wallet_id:
                isGroup && useWallet
                    ? cleanId(activeGroupWallet.value) || null
                    : null,
            paid_by: cleanId(form.paid_by) || cleanId(props.currentUserId),
            description: form.description.trim(),
            currency: form.currency || "KHR",
            rate:
                isGroup && useWallet && form.currency !== walletCurrency
                    ? Number(form.rate || 0)
                    : 0,
            total_amount: total,
            paid_at: paidAtIso,
            split_type: form.split_type,
            splits: splits.map((s) => ({
                user_id: cleanId(s.user_id),
                amount: Number(s.amount),
            })),
            is_active: true,
        });
    };

    return {
        form,
        activeGroupWallet,
        loadingWallet,
        isInitializing,
        currencyOptions,
        groupOptions,
        selectedGroupObj,
        hasSharedWallet,
        walletStats,
        isWalletInsufficient,
        availableUsers,
        paidByOptions,
        equalSharePerPerson,
        cleanId,
        getTodayDateStr,
        resolveWalletForGroup,
        syncParticipants,
        submitExpenseForm,
    };
}
