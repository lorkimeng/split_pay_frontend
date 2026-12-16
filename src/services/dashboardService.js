import api from "./api";

const dashboardService = {
    /**
     * Fetch dashboard overview data
     */
    getOverview() {
        return api.get("/dashboard");
    },
};

export default dashboardService;
