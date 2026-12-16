import api from "./api";

const groupService = {
    /**
     * Get list of groups (with search, role filter, page, per_page)
     */
    getGroups(params = {}) {
        return api.get("/groups", { params });
    },

    /**
     * Get group details by ID
     */
    getGroupById(id) {
        return api.get(`/groups/${id}`);
    },

    /**
     * Create a new group
     */
    createGroup(data) {
        return api.post("/groups", data);
    },

    /**
     * Update group information and members
     */
    updateGroup(id, data) {
        return api.put(`/groups/${id}`, data);
    },

    /**
     * Delete group (Soft Delete)
     */
    deleteGroup(id) {
        return api.delete(`/groups/${id}`);
    },
};

export default groupService;
