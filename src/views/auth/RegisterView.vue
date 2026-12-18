<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';
import { showAlert } from '@/utils/alert';
import { User, Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle2, Loader2 } from 'lucide-vue-next';
import AuthCard from '@/components/auth/AuthCard.vue';
import { validateUsername, validateEmail, validateContact, validatePassword } from '@/utils/validators';

const router = useRouter();
const authStore = useAuthStore();
const showPassword = ref(false);
const showConfirmPassword = ref(false);
const errorMessage = ref('');
const successMessage = ref('');

const form = reactive({
    username: '',
    email: '',
    contact: '',
    password: '',
    password_confirmation: '',
});

const handleRegister = async () => {
    if (!validateUsername(form.username)) return;

    if (!validateEmail(form.email)) return;

    if (!validateContact(form.contact)) return;

    if (!validatePassword(form.password)) return;

    if (form.password !== form.password_confirmation) {
        showAlert.toastError('ការបញ្ជាក់ពាក្យសម្ងាត់មិនត្រូវគ្នាទេ!');
        return;
    }

    try {
        await authStore.register({
            username: form.username.trim(),
            email: form.email.trim(),
            contact: form.contact.trim(),
            password: form.password,
            password_confirmation: form.password_confirmation,
        });

        showAlert.toastSuccess('បង្កើតគណនីថ្មីបានជោគជ័យ!');
        router.push(authStore.isAuthenticated ? '/' : '/login');
    } catch (err) {
        const errors = err.response?.data?.errors;
        const firstError = errors ? Object.values(errors)[0][0] : authStore.errorMessage;
        showAlert.toastError(firstError);
    }
};
</script>

<template>
    <AuthCard title="បង្កើតគណនីថ្មី" subtitle="ចាប់ផ្តើមគ្រប់គ្រងចំណាយជាមួយមិត្តភក្តិ និងក្រុមការងារ">
        <!-- Alerts -->
        <div
            v-if="errorMessage"
            class="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-700"
        >
            <AlertCircle class="h-4 w-4 shrink-0 text-rose-600" />
            <span>{{ errorMessage }}</span>
        </div>

        <div
            v-if="successMessage"
            class="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-700"
        >
            <CheckCircle2 class="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{{ successMessage }}</span>
        </div>

        <!-- Register Form -->
        <form class="space-y-4" @submit.prevent="handleRegister">
            <div>
                <label class="mb-1.5 block text-xs font-semibold text-slate-700">ឈ្មោះអ្នកប្រើប្រាស់ (Username)</label>
                <div class="relative">
                    <User class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                        v-model.trim="form.username"
                        type="text"
                        placeholder="ឧ. sothea"
                        class="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pr-4 pl-10 text-sm text-slate-900 transition-colors focus:border-emerald-500 focus:bg-white focus:outline-none"
                    />
                </div>
            </div>

            <div>
                <label class="mb-1.5 block text-xs font-semibold text-slate-700">អ៊ីមែល (Email)</label>
                <div class="relative">
                    <Mail class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                        v-model.trim="form.email"
                        type="email"
                        placeholder="example@gmail.com"
                        class="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pr-4 pl-10 text-sm text-slate-900 transition-colors focus:border-emerald-500 focus:bg-white focus:outline-none"
                    />
                </div>
            </div>

            <div>
                <label class="mb-1.5 block text-xs font-semibold text-slate-700">ទូរសព្ទ (Contact)</label>
                <div class="relative">
                    <Mail class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                        v-model.trim="form.contact"
                        type="text"
                        placeholder="012345678"
                        class="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pr-4 pl-10 text-sm text-slate-900 transition-colors focus:border-emerald-500 focus:bg-white focus:outline-none"
                    />
                </div>
            </div>

            <div>
                <label class="mb-1.5 block text-xs font-semibold text-slate-700">ពាក្យសម្ងាត់ (Password)</label>
                <div class="relative">
                    <Lock class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                        v-model="form.password"
                        :type="showPassword ? 'text' : 'password'"
                        placeholder="យ៉ាងតិច ៦ តួអក្សរ"
                        class="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pr-11 pl-10 text-sm text-slate-900 transition-colors focus:border-emerald-500 focus:bg-white focus:outline-none"
                    />
                    <button
                        type="button"
                        class="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                        @click="showPassword = !showPassword"
                    >
                        <EyeOff v-if="showPassword" class="h-4 w-4" />
                        <Eye v-else class="h-4 w-4" />
                    </button>
                </div>
            </div>

            <div>
                <label class="mb-1.5 block text-xs font-semibold text-slate-700">បញ្ជាក់ពាក្យសម្ងាត់ម្តងទៀត</label>
                <div class="relative">
                    <Lock class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                        v-model="form.password_confirmation"
                        :type="showConfirmPassword ? 'text' : 'password'"
                        placeholder="វាយបញ្ចូលពាក្យសម្ងាត់ម្តងទៀត"
                        class="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pr-11 pl-10 text-sm text-slate-900 transition-colors focus:border-emerald-500 focus:bg-white focus:outline-none"
                    />
                    <button
                        type="button"
                        class="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                        @click="showConfirmPassword = !showConfirmPassword"
                    >
                        <EyeOff v-if="showConfirmPassword" class="h-4 w-4" />
                        <Eye v-else class="h-4 w-4" />
                    </button>
                </div>
            </div>

            <button
                type="submit"
                :disabled="authStore.loading"
                class="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition-all hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-60"
            >
                <Loader2 v-if="authStore.loading" class="h-4 w-4 animate-spin" />
                <span>{{ authStore.loading ? 'កំពុងបង្កើតគណនី...' : 'បង្កើតគណនី' }}</span>
            </button>
        </form>

        <template #footer>
            <p class="text-xs text-slate-500">
                មានគណនីរួចហើយមែនទេ?
                <router-link to="/login" class="font-semibold text-emerald-600 hover:underline"> ចូលប្រើប្រាស់ </router-link>
            </p>
        </template>
    </AuthCard>
</template>
