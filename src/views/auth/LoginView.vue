<script setup>
import { ref, reactive } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useAuthStore } from "@/stores/authStore";
import { showAlert } from "@/utils/alert";
import {
    Mail,
    Lock,
    Eye,
    EyeOff,
    AlertCircle,
    Loader2,
    ArrowRight,
} from "lucide-vue-next";
import AuthCard from "@/components/auth/AuthCard.vue";
import { validateUsername, validatePassword } from "@/utils/validators";

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const showPassword = ref(false);
const isLoading = ref(false);
const errorMessage = ref("");

const form = reactive({
    username: "",
    password: "",
});

const handleLogin = async () => {
    if (!validateUsername(form.username)) return;
    if (!validatePassword(form.password)) return;
    try {
        await authStore.login(form);
        showAlert.toastSuccess("ចូលប្រើប្រាស់បានជោគជ័យ!");
        const redirectPath = route.query.redirect || "/";
        router.push(redirectPath);
    } catch {
        showAlert.error("បរាជ័យក្នុងការចូលប្រើប្រាស់", authStore.errorMessage);
    }
};
</script>

<template>
    <AuthCard
        title="ចូលប្រើប្រាស់ SplitPay"
        subtitle="គ្រប់គ្រងចំណាយរួម និងទូទាត់ប្រាក់យ៉ាងងាយស្រួល"
    >
        <!-- Error Alert -->
        <div
            v-if="errorMessage"
            class="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-700"
        >
            <AlertCircle class="h-4 w-4 shrink-0 text-rose-600" />
            <span>{{ errorMessage }}</span>
        </div>

        <!-- Login Form -->
        <form class="space-y-4" @submit.prevent="handleLogin">
            <div>
                <label class="mb-1.5 block text-xs font-semibold text-slate-700"
                    >ឈ្មោះអ្នកប្រើប្រាស់ (Username)</label
                >
                <div class="relative">
                    <Mail
                        class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    />
                    <input
                        v-model.trim="form.username"
                        type="text"
                        placeholder="ឧ. sokha"
                        class="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pr-4 pl-10 text-sm text-slate-900 transition-colors focus:border-emerald-500 focus:bg-white focus:outline-none"
                    />
                </div>
            </div>

            <div>
                <div class="mb-1.5 flex items-center justify-between">
                    <label class="block text-xs font-semibold text-slate-700"
                        >ពាក្យសម្ងាត់ (Password)</label
                    >
                </div>
                <div class="relative">
                    <Lock
                        class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    />
                    <input
                        v-model="form.password"
                        :type="showPassword ? 'text' : 'password'"
                        placeholder="••••••••"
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

            <button
                type="submit"
                :disabled="authStore.loading"
                class="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition-all hover:bg-emerald-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
                <Loader2
                    v-if="authStore.loading"
                    class="h-4 w-4 animate-spin"
                />
                <span>{{
                    authStore.loading ? "កំពុងចូលប្រព័ន្ធ..." : "ចូលប្រើប្រាស់"
                }}</span>
                <ArrowRight v-if="!authStore.loading" class="h-4 w-4" />
            </button>
        </form>

        <template #footer>
            <p class="text-xs text-slate-500">
                មិនទាន់មានគណនីមែនទេ?
                <router-link
                    to="/register"
                    class="font-semibold text-emerald-600 hover:underline"
                >
                    បង្កើតគណនីថ្មី
                </router-link>
            </p>
        </template>
    </AuthCard>
</template>
