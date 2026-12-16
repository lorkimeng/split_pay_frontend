<script setup>
import { Users, User, Wallet, Calendar } from 'lucide-vue-next';
import { formatCurrency, formatShortDate } from '@/utils/formatters';
import BaseCard from '@/components/common/BaseCard.vue';

defineProps({
    items: { type: Array, default: () => [] },
    periodLabel: { type: String, default: '' },
    totalMyShare: { type: Number, default: 0 },
    totalBillAmount: { type: Number, default: 0 },
    loading: { type: Boolean, default: false },
});
</script>

<template>
    <BaseCard title="តារាងប្រតិបត្តិការចំណាយលម្អិត" :subtitle="`បង្ហាញ ${items.length} ប្រតិបត្តិការ • ${periodLabel}`" no-padding>
        <!-- Skeleton Loading -->
        <div v-if="loading" class="animate-pulse space-y-3 p-5">
            <div v-for="n in 5" :key="n" class="h-10 rounded-lg bg-slate-100"></div>
        </div>

        <div v-else-if="items.length > 0" class="overflow-x-auto">
            <table class="w-full border-collapse text-left">
                <thead>
                    <tr class="border-b border-slate-200 bg-slate-50 text-sm font-bold text-slate-600">
                        <th class="px-4 py-3 text-center">ល.រ</th>
                        <th class="px-4 py-3">កាលបរិច្ឆេទ</th>
                        <th class="px-4 py-3">បរិយាយចំណាយ</th>
                        <th class="px-4 py-3">ប្រភេទ</th>
                        <th class="px-4 py-3">អ្នកចំណាយ</th>
                        <th class="px-4 py-3">ប្រភព</th>
                        <th class="px-4 py-3 text-right">ចំណែករបស់ខ្ញុំ</th>
                        <th class="px-4 py-3 text-right">វិក្កយបត្រសរុប</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 text-xs sm:text-sm">
                    <tr v-for="(item, index) in items" :key="item.id" class="transition-colors hover:bg-slate-50/70">
                        <td class="px-4 py-3 text-center text-slate-400">
                            {{ index + 1 }}
                        </td>
                        <td class="whitespace-nowrap px-4 py-3 text-slate-600">
                            <span class="inline-flex items-center gap-1.5">
                                <Calendar class="h-3.5 w-3.5 text-slate-400 print:hidden" />
                                {{ formatShortDate(item.paid_at) }}
                            </span>
                        </td>
                        <td class="px-4 py-3 font-semibold text-slate-900">
                            {{ item.title }}
                        </td>
                        <td class="whitespace-nowrap px-4 py-3">
                            <span
                                :class="[
                                    'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold',
                                    item.scope === 'group' ? 'bg-sky-50 text-sky-700' : 'bg-emerald-50 text-emerald-700',
                                ]"
                            >
                                <Users v-if="item.scope === 'group'" class="h-3 w-3" />
                                <User v-else class="h-3 w-3" />
                                {{ item.group_name }}
                            </span>
                        </td>
                        <td class="whitespace-nowrap px-4 py-3 text-xs font-medium text-slate-700">
                            {{ item.paid_by }}
                        </td>
                        <td class="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                            <span v-if="item.from_wallet" class="inline-flex items-center gap-1 font-medium text-indigo-600">
                                <Wallet class="h-3.5 w-3.5 print:hidden" />
                                Wallet
                            </span>
                            <span v-else>សាច់ប្រាក់</span>
                        </td>
                        <td class="whitespace-nowrap px-4 py-3 text-right font-bold text-slate-900 tabular-nums">
                            {{ formatCurrency(item.my_share) }}
                        </td>
                        <td class="whitespace-nowrap px-4 py-3 text-right text-slate-500 tabular-nums">
                            {{ formatCurrency(item.total_amount) }}
                        </td>
                    </tr>
                </tbody>
                <tfoot>
                    <tr class="border-t-2 border-slate-200 bg-emerald-50/60 text-xs font-bold text-slate-900 sm:text-sm">
                        <td colspan="6" class="px-4 py-3.5 text-right">សរុបរួមទាំងអស់៖</td>
                        <td class="whitespace-nowrap px-4 py-3.5 text-right text-emerald-700 tabular-nums">
                            {{ formatCurrency(totalMyShare) }}
                        </td>
                        <td class="whitespace-nowrap px-4 py-3.5 text-right text-slate-700 tabular-nums">
                            {{ formatCurrency(totalBillAmount) }}
                        </td>
                    </tr>
                </tfoot>
            </table>
        </div>

        <div v-else class="py-12 text-center text-xs text-slate-500">មិនមានទិន្នន័យចំណាយត្រូវនឹងលក្ខខណ្ឌស្វែងរកទេ។</div>
    </BaseCard>
</template>
