<script setup>
import { Printer } from 'lucide-vue-next';
import BaseCard from '@/components/common/BaseCard.vue';
import BaseButton from '@/components/common/BaseButton.vue';
import KhmerCalendar from '@/components/common/KhmerCalendar.vue';

defineProps({
    activePeriod: { type: String, required: true },
    selectedDate: { type: String, required: true },
});

const emit = defineEmits(['update:activePeriod', 'update:selectedDate', 'export-pdf', 'print']);

const periodTabs = [
    { key: 'daily', label: 'ប្រចាំថ្ងៃ' },
    { key: 'weekly', label: 'ប្រចាំសប្តាហ៍' },
    { key: 'monthly', label: 'ប្រចាំខែ' },
];
</script>

<template>
    <BaseCard class="print:hidden">
        <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
                <button
                    v-for="tab in periodTabs"
                    :key="tab.key"
                    type="button"
                    @click="emit('update:activePeriod', tab.key)"
                    :class="[
                        'rounded-lg px-4 py-1.5 text-sm font-semibold transition-all cursor-pointer',
                        activePeriod === tab.key ? 'bg-white text-emerald-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900',
                    ]"
                >
                    {{ tab.label }}
                </button>
            </div>

            <div class="flex flex-wrap items-center gap-2.5">
                <KhmerCalendar
                    :model-value="selectedDate"
                    :mode="activePeriod === 'monthly' ? 'month' : 'date'"
                    align="right"
                    @update:model-value="emit('update:selectedDate', $event)"
                />

                <BaseButton variant="outline" size="lg" :icon="Printer" @click="emit('export-pdf')"> ទាញយក PDF </BaseButton>
            </div>
        </div>
    </BaseCard>
</template>
