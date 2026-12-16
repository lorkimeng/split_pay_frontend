import { defineStore } from "pinia";
import { ref, computed } from "vue";
import api from "@/services/api";

export const useAuthStore = defineStore("auth", () => {
    const token = ref(localStorage.getItem("auth_token") || null);
    const user = ref(JSON.parse(localStorage.getItem("auth_user") || "null"));
    const loading = ref(false);
    const errorMessage = ref("");

    const isAuthenticated = computed(() => Boolean(token.value));

    const setSession = (newToken, userData) => {
        token.value = newToken;
        user.value = userData;
        localStorage.setItem("auth_token", newToken);
        localStorage.setItem("auth_user", JSON.stringify(userData));
    };

    const clearSession = () => {
        token.value = null;
        user.value = null;
        localStorage.removeItem("auth_token");
        localStorage.removeItem("auth_user");
    };

    const login = async (credentials) => {
        loading.value = true;
        errorMessage.value = "";
        try {
            const { data } = await api.post("/auth/login", credentials);
            const accessToken =
                data.token || data.access_token || data.data?.token;
            const userData = data.user || data.data?.user;

            setSession(accessToken, userData);
            return true;
        } catch (err) {
            errorMessage.value =
                err.response?.data?.message ||
                "អ៊ីមែល ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ!";
            throw err;
        } finally {
            loading.value = false;
        }
    };

    const register = async (payload) => {
        loading.value = true;
        errorMessage.value = "";
        try {
            const { data } = await api.post("/auth/register", payload);
            const accessToken =
                data.token || data.access_token || data.data?.token;
            const userData = data.user || data.data?.user;

            if (accessToken && userData) {
                setSession(accessToken, userData);
            }
            return true;
        } catch (err) {
            errorMessage.value =
                err.response?.data?.message ||
                "ការចុះឈ្មោះមិនបានជោគជ័យ សូមពិនិត្យទិន្នន័យម្តងទៀត!";
            throw err;
        } finally {
            loading.value = false;
        }
    };

    const fetchMe = async () => {
        if (!token.value) return null;
        try {
            const { data } = await api.get("/auth/profile");
            const userData = data.user || data.data || data;
            user.value = userData;
            localStorage.setItem("auth_user", JSON.stringify(userData));
            return userData;
        } catch (err) {
            clearSession();
            throw err;
        }
    };

    const logout = async () => {
        try {
            if (token.value) {
                await api.post("/auth/logout");
            }
        } catch {
        } finally {
            clearSession();
        }
    };

    return {
        token,
        user,
        loading,
        errorMessage,
        isAuthenticated,
        login,
        register,
        fetchMe,
        logout,
        clearSession,
    };
});
