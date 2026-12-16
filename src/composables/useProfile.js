import { ref, reactive } from 'vue';
import profileService from '@/services/profileService';
import { useAuthStore } from '@/stores/authStore';
import { showAlert } from '@/utils/alert';

export function useProfile() {
    const authStore = useAuthStore();

    const loading = ref(true);
    const isSavingProfile = ref(false);
    const isSavingPassword = ref(false);

    const userProfile = reactive({
        id: '',
        username: '',
        email: '',
        contact: '',
        joined_at: '',
        groups_count: 0,
        expenses_count: 0,
    });

    const profileForm = reactive({
        username: '',
        email: '',
        contact: '',
    });

    const passwordForm = reactive({
        current_password: '',
        new_password: '',
        confirm_password: '',
    });

    const syncProfileState = (data) => {
        if (!data) return;

        Object.assign(userProfile, {
            id: data.id || '',
            username: data.username || '',
            email: data.email || '',
            contact: data.contact || '',
            joined_at: data.joined_at || '',
            groups_count: Number(data.groups_count || 0),
            expenses_count: Number(data.expenses_count || 0),
        });

        Object.assign(profileForm, {
            username: userProfile.username,
            email: userProfile.email,
            contact: userProfile.contact,
        });

        // Update user info in Auth Store immediately
        if (authStore.user) {
            authStore.user = {
                ...authStore.user,
                username: userProfile.username,
                email: userProfile.email,
                contact: userProfile.contact,
            };
        }
    };

    const fetchProfile = async () => {
        loading.value = true;
        try {
            const response = await profileService.getProfile();
            syncProfileState(response.data?.data);
        } catch (err) {
            showAlert.toastError(err.response?.data?.message || 'មានបញ្ហាក្នុងការទាញយកព័ត៌មានគណនី!');
        } finally {
            loading.value = false;
        }
    };

    const handleUpdateProfile = async () => {
        if (!profileForm.username.trim() || !profileForm.email.trim()) {
            showAlert.toastError('សូមបំពេញ Username និង Email ឱ្យបានត្រឹមត្រូវ!');
            return;
        }
        if (!profileForm.contact.trim()) {
            showAlert.toastError('សូមបំពេញលេខទំនាក់ទំនងឱ្យបានត្រឹមត្រូវ!');
            return;
        }

        isSavingProfile.value = true;
        try {
            const response = await profileService.updateProfile({
                username: profileForm.username.trim(),
                email: profileForm.email.trim(),
                contact: profileForm.contact.trim(),
            });

            syncProfileState(response.data?.data);
            showAlert.toastSuccess(response.data?.message || 'បានរក្សាទុកព័ត៌មានគណនីរួចរាល់!');
        } catch (err) {
            showAlert.toastError(err.response?.data?.message || 'មានបញ្ហាក្នុងការរក្សាទុកព័ត៌មានគណនី!');
        } finally {
            isSavingProfile.value = false;
        }
    };

    const handleChangePassword = async () => {
        if (!passwordForm.current_password) {
            showAlert.toastError('សូមបញ្ចូលពាក្យសម្ងាត់បច្ចុប្បន្នជាមុនសិន!');
            return;
        }

        if (passwordForm.new_password.length < 6) {
            showAlert.toastError('ពាក្យសម្ងាត់ថ្មីត្រូវមានយ៉ាងតិច ៦ តួអក្សរ!');
            return;
        }

        if (passwordForm.new_password !== passwordForm.confirm_password) {
            showAlert.error('ពាក្យសម្ងាត់ថ្មីមិនត្រូវគ្នា!', 'សូមពិនិត្យការបញ្ជាក់ពាក្យសម្ងាត់ថ្មីម្តងទៀតឱ្យដូចគ្នា។');
            return;
        }

        isSavingPassword.value = true;
        try {
            const response = await profileService.updatePassword({
                current_password: passwordForm.current_password,
                new_password: passwordForm.new_password,
                new_password_confirmation: passwordForm.confirm_password,
            });

            passwordForm.current_password = '';
            passwordForm.new_password = '';
            passwordForm.confirm_password = '';

            showAlert.toastSuccess(response.data?.message || 'បានផ្លាស់ប្តូរពាក្យសម្ងាត់ថ្មីដោយជោគជ័យ!');
        } catch (err) {
            showAlert.toastError(err.response?.data?.message || 'មានបញ្ហាក្នុងការផ្លាស់ប្តូរពាក្យសម្ងាត់!');
        } finally {
            isSavingPassword.value = false;
        }
    };

    return {
        loading,
        isSavingProfile,
        isSavingPassword,
        userProfile,
        profileForm,
        passwordForm,
        fetchProfile,
        handleUpdateProfile,
        handleChangePassword,
    };
}
