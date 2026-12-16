import api from "./api";

const reportService = {
    /**
     * Fetch summary report (period: 'daily' | 'weekly' | 'monthly', date: 'YYYY-MM-DD')
     */
    getSummary(params = {}) {
        return api.get("/reports/summary", { params });
    },

    /**
     * Get detailed transaction report
     */
    getDetail(params = {}) {
        return api.get("/reports/detail", { params });
    },
};

export default reportService;
