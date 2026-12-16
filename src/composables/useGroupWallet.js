import { ref, computed } from "vue";
import walletService from "@/services/walletService";
import { showAlert } from "@/utils/alert";
import { formatNumber } from "@/utils/formatters";

export function useGroupWallet(groupId) {
    const wallet = ref(null);
    const loading = ref(false);
    const submittingCreate = ref(false);
    const submittingUpdate = ref(false);
    const submittingDeposit = ref(false);
    const deletingDepositId = ref(null);
    const hasLoaded = ref(false);

    const isCreateModalOpen = ref(false);
    const isSettingsModalOpen = ref(false);
    const isDepositModalOpen = ref(false);
    const editingDeposit = ref(null);

    // Calculate total spent (Total Deposited - Remaining Balance)
    const totalSpent = computed(() => {
        if (!wallet.value) return 0;
        const deposited = Number(wallet.value.total_deposited || 0);
        const remaining = Number(wallet.value.remaining_balance || 0);
        return Math.max(0, Number((deposited - remaining).toFixed(2)));
    });

    // List of member contributions (from show() or calculated from deposits)
    const memberContributions = computed(() => {
        if (!wallet.value) return [];
        if (Array.isArray(wallet.value.member_contributions)) {
            return wallet.value.member_contributions;
        }

        const map = new Map();
        for (const dep of wallet.value.deposits || []) {
            const uid = String(dep.user?.id || "");
            if (!uid) continue;

            if (!map.has(uid)) {
                map.set(uid, {
                    user: dep.user,
                    total_amount: 0,
                    count: 0,
                });
            }
            const item = map.get(uid);
            item.total_amount = Number(
                (item.total_amount + Number(dep.amount || 0)).toFixed(2),
            );
            item.count += 1;
        }
        return Array.from(map.values());
    });

    // Sort deposits by newest first
    const sortedDeposits = computed(() => {
        const list = Array.isArray(wallet.value?.deposits)
            ? [...wallet.value.deposits]
            : [];
        return list.reverse();
    });

    /**
     * Fetch group wallet data
     * Step 1: Call index(?group_id=...) to get wallet_id of the group
     * Step 2: Call show(wallet_id) to get permissions and member_contributions
     */
    const fetchGroupWallet = async (force = false) => {
        if (!groupId) return;
        if (hasLoaded.value && !force) return;

        loading.value = true;
        try {
            const listRes = await walletService.getWalletsByGroup(groupId);
            const items = listRes.data?.data?.data || [];

            if (items.length === 0) {
                wallet.value = null;
                hasLoaded.value = true;
                return;
            }

            const walletId = items[0]?.id;
            if (!walletId) {
                wallet.value = items[0];
                hasLoaded.value = true;
                return;
            }

            const detailRes = await walletService.getWalletById(walletId);
            wallet.value = detailRes.data?.data || items[0];
            hasLoaded.value = true;
        } catch (err) {
            wallet.value = null;
            showAlert.toastError(
                err.response?.data?.message ||
                    "មិនអាចទាញយកទិន្នន័យកាបូបលុយរួម (Wallet) បានទេ!",
            );
        } finally {
            loading.value = false;
        }
    };

    /**
     * Create a new wallet for a group
     */
    const handleCreateWallet = async (formPayload) => {
        if (!groupId) return;
        submittingCreate.value = true;
        try {
            const response = await walletService.createWallet({
                group_id: groupId,
                ...formPayload,
            });

            const created = response.data?.data;
            isCreateModalOpen.value = false;

            if (created?.id) {
                // Fetch show() to get full permissions & member_contributions
                const detailRes = await walletService.getWalletById(created.id);
                wallet.value = detailRes.data?.data || created;
                hasLoaded.value = true;
            } else {
                await fetchGroupWallet(true);
            }

            showAlert.toastSuccess(
                response.data?.message ||
                    "បង្កើតកាបូបលុយរួម (Wallet) បានជោគជ័យ!",
            );
        } catch (err) {
            showAlert.toastError(
                err.response?.data?.message ||
                    "មានបញ្ហាក្នុងការបង្កើតកាបូបលុយរួម (Wallet)!",
            );
        } finally {
            submittingCreate.value = false;
        }
    };

    /**
     * Update wallet holder and/or status
     */
    const handleUpdateWallet = async (payload) => {
        if (!wallet.value?.id) return;
        submittingUpdate.value = true;
        try {
            const response = await walletService.updateWallet(
                wallet.value.id,
                payload,
            );

            isSettingsModalOpen.value = false;
            const detailRes = await walletService.getWalletById(
                wallet.value.id,
            );
            wallet.value =
                detailRes.data?.data || response.data?.data || wallet.value;

            showAlert.toastSuccess(
                response.data?.message ||
                    "បានធ្វើបច្ចុប្បន្នភាពកាបូបលុយរួមដោយជោគជ័យ!",
            );
        } catch (err) {
            showAlert.toastError(
                err.response?.data?.message ||
                    "មានបញ្ហាក្នុងការកែប្រែព័ត៌មានកាបូបលុយរួម!",
            );
        } finally {
            submittingUpdate.value = false;
        }
    };

    /**
     * Toggle wallet status (Quick Toggle) with confirmation
     */
    const handleToggleWalletStatus = async () => {
        if (!wallet.value?.id) return;

        const nextState = !wallet.value.is_enabled;
        const confirmed = await showAlert.confirm({
            title: nextState
                ? "បើកដំណើរការកាបូបលុយរួម?"
                : "បិទដំណើរការកាបូបលុយរួម?",
            text: nextState
                ? "សមាជិកនឹងអាចបញ្ចូលប្រាក់បន្ថែម និងប្រើប្រាស់ថវិកាក្នុងកាបូបនេះឡើងវិញ។"
                : "នៅពេលបិទ (Disable) សមាជិកមិនអាចបញ្ចូលប្រាក់ ឬកាត់ចំណាយពីកាបូបនេះបានទេ រហូតដល់បើកដំណើរការវិញ។",
            confirmButtonText: nextState ? "បើកដំណើរការ" : "បិទ",
            cancelButtonText: "បោះបង់",
        });

        if (!confirmed) return;

        await handleUpdateWallet({
            is_enabled: nextState,
        });
    };

    // Open modal for new deposit
    const openAddDepositModal = () => {
        editingDeposit.value = null;
        isDepositModalOpen.value = true;
    };

    // Open modal for editing existing deposit
    const openEditDepositModal = (deposit) => {
        editingDeposit.value = deposit;
        isDepositModalOpen.value = true;
    };

    const closeDepositModal = () => {
        isDepositModalOpen.value = false;
        editingDeposit.value = null;
    };

    /**
     * Save deposit (Add or Update)
     */
    const handleSaveDeposit = async (payload) => {
        if (!wallet.value?.id) return;
        submittingDeposit.value = true;
        console.log("editingDeposit.value?.id", editingDeposit.value?.id);
        try {
            const isEditing = Boolean(editingDeposit.value?.id);
            const response = isEditing
                ? await walletService.updateDeposit(
                      wallet.value.id,
                      editingDeposit.value.id,
                      payload,
                  )
                : await walletService.addDeposit(wallet.value.id, payload);

            closeDepositModal();

            const detailRes = await walletService.getWalletById(
                wallet.value.id,
            );
            wallet.value =
                detailRes.data?.data || response.data?.data || wallet.value;

            showAlert.toastSuccess(
                response.data?.message ||
                    (isEditing
                        ? "បានកែប្រែប្រតិបត្តិការដាក់ប្រាក់ដោយជោគជ័យ!"
                        : "បានបញ្ចូលប្រាក់បន្ថែមដោយជោគជ័យ!"),
            );
        } catch (err) {
            showAlert.toastError(
                err.response?.data?.message ||
                    "មានបញ្ហាក្នុងការរក្សាទុកប្រតិបត្តិការដាក់ប្រាក់!",
            );
        } finally {
            submittingDeposit.value = false;
        }
    };

    /**
     * Delete a deposit record
     */
    const handleDeleteDeposit = async (deposit) => {
        if (!wallet.value?.id || !deposit?.id) return;

        const confirmed = await showAlert.confirm({
            title: "លុបប្រតិបត្តិការដាក់ប្រាក់នេះ?",
            text: `តើអ្នកពិតជាចង់លុបប្រាក់បញ្ញើរបស់ @${
                deposit.user?.username || "សមាជិក"
            } ចំនួន ${formatNumber(deposit.amount)} មែនទេ?`,
            confirmButtonText: "លុប",
            cancelButtonText: "បោះបង់",
            isDanger: true,
        });

        if (!confirmed) return;

        deletingDepositId.value = deposit.id;
        try {
            const response = await walletService.deleteDeposit(
                wallet.value.id,
                deposit.id,
            );

            const detailRes = await walletService.getWalletById(
                wallet.value.id,
            );
            wallet.value =
                detailRes.data?.data || response.data?.data || wallet.value;

            showAlert.toastSuccess(
                response.data?.message ||
                    "បានលុបប្រតិបត្តិការដាក់ប្រាក់ដោយជោគជ័យ!",
            );
        } catch (err) {
            showAlert.toastError(
                err.response?.data?.message ||
                    "មិនអាចលុបប្រតិបត្តិការដាក់ប្រាក់នេះបានទេ!",
            );
        } finally {
            deletingDepositId.value = null;
        }
    };

    return {
        wallet,
        loading,
        submittingCreate,
        submittingUpdate,
        submittingDeposit,
        deletingDepositId,
        hasLoaded,
        isCreateModalOpen,
        isSettingsModalOpen,
        isDepositModalOpen,
        editingDeposit,
        totalSpent,
        memberContributions,
        sortedDeposits,
        fetchGroupWallet,
        handleCreateWallet,
        handleUpdateWallet,
        handleToggleWalletStatus,
        openAddDepositModal,
        openEditDepositModal,
        closeDepositModal,
        handleSaveDeposit,
        handleDeleteDeposit,
    };
}
