import api from './api';

const expenseService = {
    /**
     * Get expenses list (supports group_id, scope, wallet_id, is_settled, search)
     */
    getExpenses(params = {}) {
        const cleanParams = {};
        if (params.scope) cleanParams.scope = params.scope;
        if (params.search) cleanParams.search = params.search;
        if (params.group_id) cleanParams.group_id = params.group_id;
        return api.get('/expenses', { params: cleanParams });
    },

    /**
     * Create new expense (auto deduct from Wallet if wallet_id is provided)
     */
    createExpense(payload) {
        return api.post('/expenses', payload);
    },

    /**
     * Update expense (recalculate Wallet balance if changed)
     */
    updateExpense(expenseId, payload) {
        return api.put(`/expenses/${expenseId}`, payload);
    },

    /**
     * Delete expense (refund to Wallet if paid via Wallet)
     */
    deleteExpense(expenseId) {
        return api.delete(`/expenses/${expenseId}`);
    },

    /**
     * Settle expense
     */
    settleExpense(expenseId) {
        return api.post(`/expenses/${expenseId}/settle`);
    },
};

export default expenseService;
