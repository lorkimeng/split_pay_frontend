<script setup>
import { Wallet, User, Users, ArrowDownLeft, ArrowUpRight, CheckCircle2, Clock, Pencil, Trash2, Lock, Receipt, PlusCircle } from 'lucide-vue-next';
import { formatNumber, formatShortDate } from '@/utils/formatters';
import BaseCard from '@/components/common/BaseCard.vue';
import BaseButton from '@/components/common/BaseButton.vue';

defineProps({
    expenses: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false },
    deletingId: { type: String, default: null },
    settlingId: { type: String, default: null },
});

const emit = defineEmits(['create', 'edit', 'delete', 'toggle-settle']);
</script>

<template>
    <!-- Loading Skeleton -->
    <div v-if="loading" class="animate-pulse space-y-3">
        <div class="h-16 rounded-2xl bg-slate-200/70"></div>
        <div class="h-16 rounded-2xl bg-slate-200/70"></div>
        <div class="h-16 rounded-2xl bg-slate-200/70"></div>
    </div>

    <!-- Expenses Table -->
    <BaseCard v-else-if="expenses.length > 0">
        <div class="overflow-x-auto">
            <table class="w-full text-left text-sm">
                <thead>
                    <tr class="border-b border-slate-100 text-sm font-semibold text-slate-500">
                        <th class="pb-3 pr-3">ការពិពណ៌នា</th>
                        <th class="pb-3 px-3">ប្រភេទ/ក្រុម</th>
                        <th class="pb-3 px-3">លក្ខណៈប្រតិបត្តិការ</th>
                        <th class="pb-3 px-3">ចំនួនទឹកប្រាក់សរុប</th>
                        <th class="pb-3 px-3">ស្ថានភាពទូទាត់</th>
                        <th class="pb-3 px-3">កាលបរិច្ឆេទ</th>
                        <th class="pb-3 pl-3 text-right">សកម្មភាព</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                    <tr v-for="exp in expenses" :key="exp.id" class="hover:bg-slate-50/70">
                        <!-- Description -->
                        <td class="py-3 pr-3">
                            <p class="text-xs font-bold text-slate-900">
                                {{ exp.description }}
                            </p>
                            <p class="text-[11px] text-slate-400">
                                ដោយ @{{ exp.payer?.username || 'Unknown' }}
                                <template v-if="exp.group_id || (exp.splits?.length || 0) >= 2">
                                    • បែងចែក {{ exp.splits?.length || 0 }} នាក់ ({{ exp.split_type }})
                                </template>
                            </p>
                        </td>

                        <!-- Group or Individual -->
                        <td class="py-3 px-3">
                            <span
                                v-if="exp.group"
                                class="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
                            >
                                <Users class="h-3 w-3 text-indigo-600" />
                                {{ exp.group.name }}
                            </span>
                            <span
                                v-else
                                class="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600"
                            >
                                <User class="h-3 w-3 text-slate-500" />
                                ផ្ទាល់ខ្លួន
                            </span>
                        </td>

                        <!-- Relation Type (Wallet Paid / Owed to You / Owed by You / Personal) -->
                        <td class="py-3 px-3">
                            <!-- Wallet Paid -->
                            <span
                                v-if="exp.relation_type === 'WALLET_PAID'"
                                class="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700"
                            >
                                <Wallet class="h-3 w-3" />
                                កាត់ចេញពីកាបូប
                            </span>

                            <!-- Owed to You (User A) -->
                            <span
                                v-else-if="exp.relation_type === 'OWED_TO_YOU'"
                                class="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700"
                            >
                                <ArrowDownLeft class="h-3 w-3" />
                                គេជំពាក់ +{{ formatNumber(exp.relation_amount) }}
                            </span>

                            <span
                                v-else-if="exp.relation_type === 'YOU_OWE'"
                                :class="[
                                    'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold',
                                    exp.my_is_settled || exp.is_settled ? 'bg-slate-100 text-slate-400 line-through' : 'bg-rose-50 text-rose-700',
                                ]"
                            >
                                <ArrowUpRight class="h-3 w-3" />
                                ជំពាក់គេ -{{ formatNumber(exp.relation_amount) }}
                            </span>

                            <!-- Personal Expense -->
                            <span
                                v-else-if="exp.relation_type === 'PERSONAL'"
                                class="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600"
                            >
                                <User class="h-3 w-3" />
                                ចំណាយផ្ទាល់ខ្លួន
                            </span>

                            <!-- Other Group Expense -->
                            <span v-else class="text-[11px] text-slate-400"> ប្រតិបត្តិការក្រុម </span>
                        </td>

                        <!-- Total Amount -->
                        <td class="py-3 px-3">
                            <span class="text-xs font-bold text-slate-900">
                                {{ formatNumber(exp.total_amount) }}
                            </span>
                            <span class="ml-1 text-[10px] font-medium text-slate-400">
                                {{ exp.currency }}
                            </span>
                        </td>

                        <!-- Settlement Status (Settled / Unsettled) -->
                        <td class="py-3 px-3">
                            <!-- 1. Wallet Paid -->
                            <span
                                v-if="exp.is_wallet_paid"
                                class="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700"
                            >
                                <CheckCircle2 class="h-3 w-3" />
                                ទូទាត់រួច (Wallet)
                            </span>

                            <span
                                v-else-if="exp.is_settled"
                                class="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700"
                            >
                                <CheckCircle2 class="h-3 w-3" />
                                បានទូទាត់រួច
                            </span>

                            <span
                                v-else-if="exp.relation_type === 'YOU_OWE' && exp.my_is_settled"
                                class="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700"
                            >
                                <CheckCircle2 class="h-3 w-3" />
                                បានទូទាត់រួច
                            </span>

                            <span
                                v-else
                                :class="[
                                    'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                                    (exp.can_modify || exp.relation_type === 'OWED_TO_YOU') && (exp.debtors_settled_count || 0) > 0
                                        ? 'bg-sky-50 text-sky-700'
                                        : 'bg-amber-50 text-amber-700',
                                ]"
                            >
                                <Clock class="h-3 w-3" />
                                <template v-if="(exp.can_modify || exp.relation_type === 'OWED_TO_YOU') && (exp.debtors_count || 0) > 0">
                                    បានទូទាត់({{ exp.debtors_settled_count || 0 }}/{{ exp.debtors_count }})
                                </template>
                                <template v-else> មិនទាន់ទូទាត់ </template>
                            </span>
                        </td>

                        <!-- Date -->
                        <td class="py-3 px-3 text-[11px] text-slate-400">
                            {{ formatShortDate(exp.paid_at) }}
                        </td>

                        <!-- Actions: only creator can edit/delete -->
                        <td class="py-3 pl-3 text-right">
                            <div
                                v-if="exp.can_modify && (exp.is_wallet_paid || exp.is_personal_only || !exp.is_settled)"
                                class="inline-flex items-center justify-end gap-1"
                            >
                                <button
                                    type="button"
                                    title="កែប្រែចំណាយ"
                                    :disabled="deletingId === exp.id"
                                    @click="emit('edit', exp)"
                                    class="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-40 cursor-pointer"
                                >
                                    <Pencil class="h-3.5 w-3.5" />
                                </button>

                                <button
                                    type="button"
                                    title="លុបចំណាយ"
                                    :disabled="deletingId === exp.id"
                                    @click="emit('delete', exp)"
                                    class="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40 cursor-pointer"
                                >
                                    <Trash2 class="h-3.5 w-3.5" />
                                </button>
                            </div>

                            <span
                                v-else-if="!exp.is_wallet_paid && !exp.is_personal_only && exp.is_settled"
                                title="ប្រតិបត្តិការដែលបានទូទាត់សងរួចហើយ មិនអាចកែប្រែ ឬលុបបានទេ"
                                class="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-400"
                            >
                                <Lock class="h-3 w-3" />
                                បានបិទបញ្ចប់
                            </span>

                            <span v-else class="text-[11px] text-slate-300"> — </span>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </BaseCard>

    <!-- Empty State -->
    <BaseCard v-else>
        <div class="flex flex-col items-center justify-center py-12 text-center">
            <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <Receipt class="h-6 w-6" />
            </div>
            <h3 class="mt-3 text-sm font-bold text-slate-900">មិនទាន់មានកំណត់ត្រាចំណាយនៅឡើយទេ</h3>
            <p class="mt-1 max-w-md text-xs text-slate-500">
                ចាប់ផ្តើមកត់ត្រាការចំណាយផ្ទាល់ខ្លួន ឬការចំណាយរបស់ក្រុម ដើម្បីតាមដានសមតុល្យកាបូប និងបំណុលរវាងសមាជិក។
            </p>

            <BaseButton class="mt-4" variant="primary" :icon="PlusCircle" @click="emit('create')"> បន្ថែមចំណាយថ្មី </BaseButton>
        </div>
    </BaseCard>
</template>
