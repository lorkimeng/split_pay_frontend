import api from "./api";

const profileService = {
    /**
     * Get profile and account status
     */
    getProfile() {
        return api.get("/profile");
    },

    /**
     * Update profile
     */
    updateProfile(data) {
        return api.put("/profile", data);
    },

    /**
     * Change password
     */
    updatePassword(data) {
        return api.put("/profile/password", data);
    },
};

export default profileService;
