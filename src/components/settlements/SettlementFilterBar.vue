<script setup>
import { CheckCircle2, Search } from 'lucide-vue-next';
import BaseCard from '@/components/common/BaseCard.vue';
import BaseButton from '@/components/common/BaseButton.vue';

defineProps({
    activeTab: { type: String, required: true },
    searchQuery: { type: String, default: '' },
    stats: {
        type: Object,
        required: true,
    },
    submitting: { type: Boolean, default: false },
});

const emit = defineEmits(['update:activeTab', 'update:searchQuery', 'settle-all']);
</script>

<template>
    <BaseCard>
        <div class="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <!-- Filter Tabs -->
            <div class="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 p-1">
                <button
                    type="button"
                    @click="emit('update:activeTab', 'pending')"
                    :class="[
                        'rounded-md px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer',
                        activeTab === 'pending' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900',
                    ]"
                >
                    មិនទាន់ទូទាត់ ({{ stats.pendingCount }})
                </button>

                <button
                    type="button"
                    @click="emit('update:activeTab', 'owed_to_me')"
                    :class="[
                        'rounded-md px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer',
                        activeTab === 'owed_to_me' ? 'bg-white text-emerald-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900',
                    ]"
                >
                    ទទួលបាន ({{ stats.owedToMeCount }})
                </button>

                <button
                    type="button"
                    @click="emit('update:activeTab', 'i_owe')"
                    :class="[
                        'rounded-md px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer',
                        activeTab === 'i_owe' ? 'bg-white text-rose-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900',
                    ]"
                >
                    ត្រូវសង ({{ stats.iOweCount }})
                </button>

                <button
                    type="button"
                    @click="emit('update:activeTab', 'paid')"
                    :class="[
                        'rounded-md px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer',
                        activeTab === 'paid' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900',
                    ]"
                >
                    បានទូទាត់រួច ({{ stats.paidCount }})
                </button>
            </div>

            <!-- Search & Settle All Button -->
            <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div class="relative">
                    <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        :value="searchQuery"
                        @input="emit('update:searchQuery', $event.target.value)"
                        placeholder="ស្វែងរកឈ្មោះ ឬក្រុម..."
                        class="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pr-9 pl-10 text-sm text-slate-800 transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                    />
                </div>

                <!-- <BaseButton
                    v-if="stats.pendingCount > 0 && activeTab !== 'paid'"
                    variant="secondary"
                    :icon="CheckCircle2"
                    :disabled="submitting"
                    @click="emit('settle-all')"
                >
                    ទូទាត់ទាំងអស់
                </BaseButton> -->
            </div>
        </div>
    </BaseCard>
</template>
