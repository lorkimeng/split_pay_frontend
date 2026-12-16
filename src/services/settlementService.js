import api from "./api";

const settlementService = {
    /**
     * Get all settlements
     */
    getAll(params = {}) {
        return api.get("/settlements", { params });
    },

    /**
     * Store a new settlement and mark it as completed immediately
     */
    create(payload) {
        return api.post("/settlements", payload);
    },
};

export default settlementService;
