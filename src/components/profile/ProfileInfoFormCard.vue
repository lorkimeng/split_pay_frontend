<script setup>
import { Mail, Phone, Save } from 'lucide-vue-next';
import BaseCard from '@/components/common/BaseCard.vue';
import BaseButton from '@/components/common/BaseButton.vue';

defineProps({
    form: { type: Object, required: true },
    loading: { type: Boolean, default: false },
});

const emit = defineEmits(['submit']);
</script>

<template>
    <BaseCard title="ព័ត៌មានផ្ទាល់ខ្លួន" subtitle="ធ្វើបច្ចុប្បន្នភាព Username អ៊ីមែល និងលេខទូរស័ព្ទទំនាក់ទំនងរបស់អ្នក">
        <form class="space-y-4" @submit.prevent="emit('submit')">
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <!-- Username -->
                <div>
                    <label class="mb-1.5 block text-sm font-semibold text-slate-700">
                        ឈ្មោះគណនី (Username)
                        <span class="text-rose-500">*</span>
                    </label>
                    <div class="relative">
                        <span class="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm font-semibold text-slate-400"> @ </span>
                        <input
                            v-model="form.username"
                            type="text"
                            placeholder="username"
                            class="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pr-3.5 pl-9 text-sm text-slate-900 transition-colors focus:border-emerald-500 focus:bg-white focus:outline-none"
                        />
                    </div>
                </div>

                <!-- Email -->
                <div>
                    <label class="mb-1.5 block text-sm font-semibold text-slate-700">
                        អាសយដ្ឋានអ៊ីមែល (Email)
                        <span class="text-rose-500">*</span>
                    </label>
                    <div class="relative">
                        <Mail class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            v-model="form.email"
                            type="email"
                            placeholder="example@gmail.com"
                            class="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pr-3.5 pl-10 text-sm text-slate-900 transition-colors focus:border-emerald-500 focus:bg-white focus:outline-none"
                        />
                    </div>
                </div>

                <!-- Contact -->
                <div>
                    <label class="mb-1.5 block text-sm font-semibold text-slate-700">
                        លេខទូរស័ព្ទទំនាក់ទំនង (Contact)
                        <span class="text-rose-500">*</span>
                    </label>
                    <div class="relative">
                        <Phone class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            v-model="form.contact"
                            type="text"
                            placeholder="012 345 678"
                            class="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pr-3.5 pl-10 text-sm text-slate-900 transition-colors focus:border-emerald-500 focus:bg-white focus:outline-none"
                        />
                    </div>
                </div>
            </div>

            <div class="flex justify-end border-t border-slate-100 pt-4">
                <BaseButton type="submit" variant="primary" :icon="Save" :loading="loading"> រក្សាទុកព័ត៌មាន </BaseButton>
            </div>
        </form>
    </BaseCard>
</template>
