<script setup>
import { PartyPopper, Clock } from 'lucide-vue-next';
import BaseCard from '@/components/common/BaseCard.vue';
import SettlementItemRow from './SettlementItemRow.vue';

defineProps({
    items: { type: Array, default: () => [] },
    activeTab: { type: String, required: true },
    currentUser: { type: Object, required: true },
    pagination: {
        type: Object,
        default: () => ({ current_page: 1, last_page: 1 }),
    },
    submitting: { type: Boolean, default: false },
    settlingId: { type: String, default: null },
});

const emit = defineEmits(['settle', 'page-change']);

const getItemKey = (item, index) => {
    if (item.id || item._id) return String(item.id || item._id);
    return `${item.expense_id || 'exp'}-${item.payer_id || 'p'}-${item.receiver_id || 'r'}-${index}`;
};
</script>

<template>
    <BaseCard
        :title="activeTab === 'paid' ? 'ប្រវត្តិដែលបានទូទាត់រួចរាល់' : 'បញ្ជីបំណុលដែលត្រូវទូទាត់'"
        :subtitle="activeTab === 'paid' ? 'កំណត់ត្រានៃការទូទាត់សងដែលបានបញ្ចប់ដោយជោគជ័យ' : 'ចុចប៊ូតុង \'ទូទាត់សង\' បន្ទាប់ពីបានផ្ទេរ ឬទទួលប្រាក់រួច'"
        no-padding
    >
        <div v-if="items.length > 0" class="divide-y divide-slate-100">
            <SettlementItemRow
                v-for="(item, index) in items"
                :key="getItemKey(item, index)"
                :item="item"
                :current-user="currentUser"
                :submitting="submitting"
                :settling-id="settlingId"
                @settle="emit('settle', $event)"
            />
        </div>

        <!-- Empty State -->
        <div v-else class="flex flex-col items-center justify-center py-12 text-center">
            <div class="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <PartyPopper v-if="activeTab !== 'paid'" class="h-7 w-7" />
                <Clock v-else class="h-7 w-7 text-slate-400" />
            </div>
            <h3 class="mt-4 text-base font-bold text-slate-900">
                {{ activeTab === 'paid' ? 'មិនទាន់មានប្រវត្តិទូទាត់នៅឡើយទេ' : 'អបអរសាទរ! មិនមានបំណុលនៅសល់ទេ' }}
            </h3>
            <p class="mt-1 max-w-sm text-xs text-slate-500">
                {{
                    activeTab === 'paid'
                        ? 'រាល់ប្រតិបត្តិការដែលអ្នកបានចុចទូទាត់សង នឹងបង្ហាញនៅទីនេះ។'
                        : 'បំណុលទាំងអស់ត្រូវបានទូទាត់រួចរាល់ ឬមិនមានទិន្នន័យត្រូវនឹងការស្វែងរករបស់អ្នកទេ។'
                }}
            </p>
        </div>

        <!-- Pagination For Paid Tab -->
        <div
            v-if="activeTab === 'paid' && pagination.last_page > 1"
            class="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-600"
        >
            <span>
                ទំព័រទី {{ pagination.current_page }} នៃ
                {{ pagination.last_page }}
            </span>
            <div class="flex gap-2">
                <button
                    type="button"
                    :disabled="pagination.current_page <= 1"
                    class="rounded-lg border border-slate-200 px-3 py-1.5 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                    @click="emit('page-change', pagination.current_page - 1)"
                >
                    មុន
                </button>
                <button
                    type="button"
                    :disabled="pagination.current_page >= pagination.last_page"
                    class="rounded-lg border border-slate-200 px-3 py-1.5 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                    @click="emit('page-change', pagination.current_page + 1)"
                >
                    បន្ទាប់
                </button>
            </div>
        </div>
    </BaseCard>
</template>
