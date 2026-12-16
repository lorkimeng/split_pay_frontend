import { ref, reactive } from "vue";
import groupService from "@/services/groupService";
import userService from "@/services/userService";
import { useAuthStore } from "@/stores/authStore";
import { showAlert } from "@/utils/alert";

export function useGroups() {
    const authStore = useAuthStore();

    const groups = ref([]);
    const availableUsers = ref([]);
    const loading = ref(true);
    const submitting = ref(false);
    const loadingDetail = ref(false);

    const pagination = reactive({
        current_page: 1,
        per_page: 12,
        total: 0,
        last_page: 1,
    });

    const filters = reactive({
        search: "",
        role: "all", // 'all' | 'created' | 'joined'
    });

    // Modal States
    const isFormModalOpen = ref(false);
    const editingGroup = ref(null);
    const isDetailModalOpen = ref(false);
    const selectedGroup = ref(null);

    /**
     * Fetch groups from backend
     */
    const fetchGroups = async (page = 1) => {
        loading.value = true;
        try {
            const response = await groupService.getGroups({
                page,
                per_page: pagination.per_page,
                search: filters.search.trim() || undefined,
                role: filters.role !== "all" ? filters.role : undefined,
            });

            const payload = response.data?.data || {};
            groups.value = Array.isArray(payload.data) ? payload.data : [];
            pagination.current_page = Number(payload.current_page || 1);
            pagination.per_page = Number(payload.per_page || 12);
            pagination.total = Number(payload.total || 0);
            pagination.last_page = Number(payload.last_page || 1);
        } catch (err) {
            showAlert.toastError(
                err.response?.data?.message ||
                    "មានបញ្ហាក្នុងការទាញយកបញ្ជីក្រុម!",
            );
        } finally {
            loading.value = false;
        }
    };

    /**
     * Fetch available users for group membership
     */
    const fetchAvailableUsers = async () => {
        if (availableUsers.value.length > 0) return;
        try {
            const response = await userService.getUsers({ per_page: 200 });
            const raw = response.data?.data;
            const list = Array.isArray(raw) ? raw : raw?.data || [];
            const currentUserId = String(
                authStore.user?.id || authStore.user?._id || "",
            );

            // Remove current user from the list (because the creator is automatically an ADMIN)
            availableUsers.value = list
                .map((u) => ({
                    id: String(u.id || u._id),
                    username: u.username || "",
                    email: u.email || "",
                }))
                .filter((u) => u.id && u.id !== currentUserId);
        } catch {
            availableUsers.value = [];
        }
    };

    const openCreateModal = async () => {
        editingGroup.value = null;
        await fetchAvailableUsers();
        isFormModalOpen.value = true;
    };

    const openEditModal = async (group) => {
        editingGroup.value = group;
        await fetchAvailableUsers();
        isFormModalOpen.value = true;
    };

    const closeFormModal = () => {
        isFormModalOpen.value = false;
        editingGroup.value = null;
    };

    /**
     * Create or update a group
     */
    const handleSaveGroup = async (formPayload) => {
        submitting.value = true;
        try {
            if (editingGroup.value?.id) {
                const response = await groupService.updateGroup(
                    editingGroup.value.id,
                    formPayload,
                );
                const updated = response.data?.data;
                if (updated) {
                    const idx = groups.value.findIndex(
                        (g) => g.id === updated.id,
                    );
                    if (idx !== -1) groups.value[idx] = updated;
                    if (selectedGroup.value?.id === updated.id) {
                        selectedGroup.value = updated;
                    }
                }
                showAlert.toastSuccess(
                    response.data?.message || "កែប្រែព័ត៌មានក្រុមបានជោគជ័យ!",
                );
            } else {
                const response = await groupService.createGroup(formPayload);
                showAlert.toastSuccess(
                    response.data?.message || "បង្កើតក្រុមថ្មីបានដោយជោគជ័យ!",
                );
                await fetchGroups(1);
            }
            closeFormModal();
        } catch (err) {
            showAlert.toastError(
                err.response?.data?.message ||
                    "មានបញ្ហាក្នុងការរក្សាទុកទិន្នន័យក្រុម!",
            );
        } finally {
            submitting.value = false;
        }
    };

    /**
     * View group details (GET /groups/{id})
     */
    const openDetailModal = async (group) => {
        selectedGroup.value = group;
        isDetailModalOpen.value = true;
        loadingDetail.value = true;

        try {
            const response = await groupService.getGroupById(group.id);
            if (response.data?.data) {
                selectedGroup.value = response.data.data;
            }
        } catch (err) {
            showAlert.toastError(
                err.response?.data?.message ||
                    "មិនអាចទាញយកព័ត៌មានលម្អិតក្រុមបានទេ!",
            );
        } finally {
            loadingDetail.value = false;
        }
    };

    const closeDetailModal = () => {
        isDetailModalOpen.value = false;
        selectedGroup.value = null;
    };

    /**
     * Delete group (with confirmation dialog)
     */
    const handleDeleteGroup = async (group) => {
        const confirmed = await showAlert.confirm({
            title: "លុបក្រុមនេះ?",
            text: `តើអ្នកប្រាកដថាចង់លុបក្រុម "${group.name}" ឬ?`,
            confirmText: "លុប",
            cancelText: "បោះបង់",
            isDanger: true,
        });
        if (!confirmed) return;

        try {
            const response = await groupService.deleteGroup(group.id);
            showAlert.toastSuccess(
                response.data?.message || "ក្រុមត្រូវបានលុបដោយជោគជ័យ!",
            );

            if (selectedGroup.value?.id === group.id) {
                closeDetailModal();
            }

            const targetPage =
                groups.value.length === 1 && pagination.current_page > 1
                    ? pagination.current_page - 1
                    : pagination.current_page;
            await fetchGroups(targetPage);
        } catch (err) {
            showAlert.error(
                "មិនអាចលុបក្រុមបានទេ!",
                err.response?.data?.message ||
                    "មានបញ្ហាកើតឡើងក្នុងការលុបក្រុមនេះ។",
            );
        }
    };

    return {
        groups,
        availableUsers,
        loading,
        submitting,
        loadingDetail,
        pagination,
        filters,
        isFormModalOpen,
        editingGroup,
        isDetailModalOpen,
        selectedGroup,
        fetchGroups,
        openCreateModal,
        openEditModal,
        closeFormModal,
        handleSaveGroup,
        openDetailModal,
        closeDetailModal,
        handleDeleteGroup,
    };
}
