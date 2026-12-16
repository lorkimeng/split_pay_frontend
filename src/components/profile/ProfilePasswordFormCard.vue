<script setup>
import { ref } from "vue";
import { Lock, Eye, EyeOff, KeyRound } from "lucide-vue-next";
import BaseCard from "@/components/common/BaseCard.vue";
import BaseButton from "@/components/common/BaseButton.vue";

defineProps({
    form: { type: Object, required: true },
    loading: { type: Boolean, default: false },
});

const emit = defineEmits(["submit"]);

const showCurrentPw = ref(false);
const showNewPw = ref(false);
const showConfirmPw = ref(false);
</script>

<template>
    <BaseCard
        title="សុវត្ថិភាព និងពាក្យសម្ងាត់"
        subtitle="ផ្លាស់ប្តូរពាក្យសម្ងាត់របស់អ្នកដើម្បីការពារសុវត្ថិភាពគណនី"
    >
        <form class="space-y-4" @submit.prevent="emit('submit')">
            <!-- Current Password -->
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <!-- Current Password -->
                <div>
                    <label
                        class="mb-1.5 block text-sm font-semibold text-slate-700"
                    >
                        ពាក្យសម្ងាត់បច្ចុប្បន្ន
                        <span class="text-rose-500">*</span>
                    </label>
                    <div class="relative">
                        <Lock
                            class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                        />
                        <input
                            v-model="form.current_password"
                            :type="showCurrentPw ? 'text' : 'password'"
                            placeholder="••••••••"
                            class="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pr-10 pl-10 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                        />
                        <button
                            type="button"
                            @click="showCurrentPw = !showCurrentPw"
                            class="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                            <EyeOff v-if="showCurrentPw" class="h-4 w-4" />
                            <Eye v-else class="h-4 w-4" />
                        </button>
                    </div>
                </div>

                <!-- New Password -->
                <div>
                    <label
                        class="mb-1.5 block text-sm font-semibold text-slate-700"
                    >
                        ពាក្យសម្ងាត់ថ្មី
                        <span class="text-rose-500">*</span>
                    </label>
                    <div class="relative">
                        <KeyRound
                            class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                        />
                        <input
                            v-model="form.new_password"
                            :type="showNewPw ? 'text' : 'password'"
                            placeholder="យ៉ាងតិច ៦ តួអក្សរ"
                            class="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pr-10 pl-10 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                        />
                        <button
                            type="button"
                            @click="showNewPw = !showNewPw"
                            class="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                            <EyeOff v-if="showNewPw" class="h-4 w-4" />
                            <Eye v-else class="h-4 w-4" />
                        </button>
                    </div>
                </div>

                <!-- Confirm New Password -->
                <div>
                    <label
                        class="mb-1.5 block text-sm font-semibold text-slate-700"
                    >
                        បញ្ជាក់ពាក្យសម្ងាត់ថ្មី
                        <span class="text-rose-500">*</span>
                    </label>
                    <div class="relative">
                        <KeyRound
                            class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                        />
                        <input
                            v-model="form.confirm_password"
                            :type="showConfirmPw ? 'text' : 'password'"
                            placeholder="វាយពាក្យសម្ងាត់ថ្មីម្តងទៀត"
                            class="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pr-10 pl-10 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                        />
                        <button
                            type="button"
                            @click="showConfirmPw = !showConfirmPw"
                            class="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                            <EyeOff v-if="showConfirmPw" class="h-4 w-4" />
                            <Eye v-else class="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </div>

            <div class="flex justify-end border-t border-slate-100 pt-4">
                <BaseButton
                    type="submit"
                    variant="outline"
                    :icon="Lock"
                    :loading="loading"
                >
                    ផ្លាស់ប្តូរពាក្យសម្ងាត់
                </BaseButton>
            </div>
        </form>
    </BaseCard>
</template>
