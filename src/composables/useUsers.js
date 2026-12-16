import { ref } from "vue";
import groupService from "@/services/groupService";

export function useUsers() {
    const users = ref([]);
    const usersLoading = ref(false);

    const fetchUsers = async (force = false) => {
        // ការពារកុំឱ្យហៅ API ស្ទួន បើមានទិន្នន័យរួចហើយ
        if (!force && users.value.length > 0) {
            return users.value;
        }

        usersLoading.value = true;
        try {
            const res = await groupService.getUsers();
            const rawList = Array.isArray(res?.data?.data)
                ? res.data.data
                : Array.isArray(res?.data)
                  ? res.data
                  : [];

            users.value = rawList.map((u) => ({
                id: String(u.id || u._id?.$oid || u._id || ""),
                username: u.username || "",
                email: u.email || "",
            }));
            return users.value;
        } catch (err) {
            console.error("fetchUsers Error:", err);
            return [];
        } finally {
            usersLoading.value = false;
        }
    };

    return {
        users,
        usersLoading,
        fetchUsers,
    };
}
