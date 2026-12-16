import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import groupService from '@/services/groupService';
import userService from '@/services/userService';
import { showAlert } from '@/utils/alert';

export function useGroupDetail(groupId) {
    const router = useRouter();

    const group = ref(null);
    const availableUsers = ref([]);
    const loading = ref(true);
    const loadingUsers = ref(false);
    const updatingMembers = ref(false);
    const submittingEdit = ref(false);
    const activeTab = ref('expenses'); // 'expenses' | 'members' | 'wallet'
    const isEditModalOpen = ref(false);

    const canManage = computed(() => Boolean(group.value?.is_admin || group.value?.is_creator));

    const isCreator = computed(() => Boolean(group.value?.is_creator));

    /**
     * Get group detail by ID
     */
    const fetchGroupDetail = async () => {
        if (!groupId) return;
        loading.value = true;
        try {
            const response = await groupService.getGroupById(groupId);
            group.value = response.data?.data || null;
        } catch (err) {
            showAlert.toastError(err.response?.data?.message || 'មិនអាចទាញយកព័ត៌មានលម្អិតក្រុមបានទេ!');
            router.push({ name: 'groups' });
        } finally {
            loading.value = false;
        }
    };

    /**
     * Get available users for adding members
     */
    const fetchAvailableUsers = async () => {
        if (availableUsers.value.length > 0) return;
        loadingUsers.value = true;
        try {
            const response = await userService.getUsers({ per_page: 200 });
            const raw = response.data?.data;
            const list = Array.isArray(raw) ? raw : raw?.data || [];

            availableUsers.value = list.map((u) => ({
                id: String(u.id || u._id),
                username: u.username || 'Unknown',
                email: u.email || '',
            }));
        } catch {
            availableUsers.value = [];
        } finally {
            loadingUsers.value = false;
        }
    };

    /**
     * Add new members to group (can select multiple via BaseSelect)
     */
    const handleAddMembers = async (newUserIds) => {
        if (!group.value || !Array.isArray(newUserIds) || newUserIds.length === 0) {
            showAlert.toastError('សូមជ្រើសរើសសមាជិកយ៉ាងតិច ១ នាក់ជាមុនសិន!');
            return false;
        }

        updatingMembers.value = true;
        try {
            const existingMembers = (group.value.members || []).map((m) => ({
                user_id: String(m.id),
                role: m.role || 'MEMBER',
            }));

            const existingSet = new Set(existingMembers.map((m) => m.user_id));
            const mergedMembers = [...existingMembers];

            for (const rawId of newUserIds) {
                const uid = String(rawId);
                if (uid && !existingSet.has(uid)) {
                    existingSet.add(uid);
                    mergedMembers.push({
                        user_id: uid,
                        role: 'MEMBER',
                    });
                }
            }

            const response = await groupService.updateGroup(group.value.id, {
                members: mergedMembers,
            });

            if (response.data?.data) {
                // save is_admin & current_user_role from show() or update()
                group.value = {
                    ...group.value,
                    ...response.data.data,
                };
            } else {
                await fetchGroupDetail();
            }

            showAlert.toastSuccess('បានបន្ថែមសមាជិកថ្មីចូលក្រុមដោយជោគជ័យ!');
            return true;
        } catch (err) {
            showAlert.toastError(err.response?.data?.message || 'មានបញ្ហាក្នុងការបន្ថែមសមាជិកចូលក្រុម!');
            return false;
        } finally {
            updatingMembers.value = false;
        }
    };

    /**
     * Remove member from group
     */
    const handleRemoveMember = async (member) => {
        if (!group.value) return;

        if (String(member.id) === String(group.value.creator?.id)) {
            showAlert.toastError('មិនអាចដកអ្នកបង្កើតក្រុមចេញបានទេ!');
            return;
        }

        const confirmed = await showAlert.confirm({
            title: 'លុបសមាជិកនេះ?',
            text: `តើអ្នកប្រាកដថាចង់លុបសមាជិក "${member.username}" ឬ?`,
            confirmText: 'លុប',
            cancelText: 'បោះបង់',
            isDanger: true,
        });
        if (!confirmed) return;

        updatingMembers.value = true;
        try {
            const remainingMembers = (group.value.members || [])
                .filter((m) => String(m.id) !== String(member.id))
                .map((m) => ({
                    user_id: String(m.id),
                    role: m.role || 'MEMBER',
                }));

            const response = await groupService.updateGroup(group.value.id, {
                members: remainingMembers,
            });

            if (response.data?.data) {
                group.value = {
                    ...group.value,
                    ...response.data.data,
                };
            }
            showAlert.toastSuccess(`បានដក @${member.username} ចេញពីក្រុមរួចរាល់!`);
        } catch (err) {
            showAlert.toastError(err.response?.data?.message || 'មានបញ្ហាក្នុងការដកសមាជិកចេញពីក្រុម!');
        } finally {
            updatingMembers.value = false;
        }
    };

    /**
     * Update group info via Modal
     */
    const handleUpdateGroupInfo = async (formPayload) => {
        if (!group.value) return;
        submittingEdit.value = true;
        try {
            const response = await groupService.updateGroup(group.value.id, formPayload);
            if (response.data?.data) {
                group.value = {
                    ...group.value,
                    ...response.data.data,
                };
            }
            isEditModalOpen.value = false;
            showAlert.toastSuccess(response.data?.message || 'កែប្រែព័ត៌មានក្រុមបានជោគជ័យ!');
        } catch (err) {
            showAlert.toastError(err.response?.data?.message || 'មានបញ្ហាក្នុងការកែប្រែព័ត៌មានក្រុម!');
        } finally {
            submittingEdit.value = false;
        }
    };

    /**
     * Delete group (only Creator can do this)
     */
    const handleDeleteGroup = async () => {
        if (!group.value) return;

        const confirmed = await showAlert.confirm({
            title: 'លុបក្រុមនេះ?',
            text: `តើអ្នកប្រាកដថាចង់លុបក្រុម "${group.value.name}" ឬ?`,
            confirmText: 'លុប',
            cancelText: 'បោះបង់',
            isDanger: true,
        });
        if (!confirmed) return;

        try {
            const response = await groupService.deleteGroup(group.value.id);
            showAlert.toastSuccess(response.data?.message || 'ក្រុមត្រូវបានលុបដោយជោគជ័យ!');
            router.push({ name: 'groups' });
        } catch (err) {
            showAlert.error('មិនអាចលុបក្រុមបានទេ!', err.response?.data?.message || 'មានបញ្ហាកើតឡើងក្នុងការលុបក្រុមនេះ។');
        }
    };

    return {
        group,
        availableUsers,
        loading,
        loadingUsers,
        updatingMembers,
        submittingEdit,
        activeTab,
        isEditModalOpen,
        canManage,
        isCreator,
        fetchGroupDetail,
        fetchAvailableUsers,
        handleAddMembers,
        handleRemoveMember,
        handleUpdateGroupInfo,
        handleDeleteGroup,
    };
}
