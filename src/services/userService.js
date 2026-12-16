import api from "./api";

const userService = {
    getUsers(params = {}) {
        return api.get("/users", { params });
    },
};

export default userService;
