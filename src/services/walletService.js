import api from "./api";

const walletService = {
    /**
     * Get list of wallets by group_id
     */
    getWalletsByGroup(groupId, params = {}) {
        return api.get("/wallets", {
            params: {
                group_id: groupId,
                per_page: 1,
                ...params,
            },
        });
    },

    /**
     * Get detailed information of a wallet (including permissions & member_contributions)
     */
    getWalletById(walletId) {
        return api.get(`/wallets/${walletId}`);
    },

    /**
     * Create a new wallet for a group
     */
    createWallet(payload) {
        return api.post("/wallets", payload);
    },

    /**
     * Update wallet holder or status
     */
    updateWallet(walletId, payload) {
        return api.put(`/wallets/${walletId}`, payload);
    },

    /**
     * Add deposit to wallet
     */
    addDeposit(walletId, payload) {
        return api.post(`/wallets/${walletId}/deposits`, payload);
    },

    /**
     * Update deposit
     */
    updateDeposit(walletId, depositId, payload) {
        return api.put(`/wallets/${walletId}/deposits/${depositId}`, payload);
    },

    /**
     * Delete deposit
     */
    deleteDeposit(walletId, depositId) {
        return api.delete(`/wallets/${walletId}/deposits/${depositId}`);
    },
};

export default walletService;
