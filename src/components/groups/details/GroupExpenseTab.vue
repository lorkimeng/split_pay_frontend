<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { Receipt, Calendar, Wallet, Banknote, CheckCircle2, Clock } from 'lucide-vue-next';
import expenseService from '@/services/expenseService';
import { formatCurrency, formatShortDate } from '@/utils/formatters';

const props = defineProps({
    groupId: {
        type: String,
        required: true,
    },
});

const loading = ref(false);
const error = ref(null);
const expenses = ref([]);

const cleanId = (val) => {
    if (!val) return '';
    if (typeof val === 'object') return String(val.$oid || val._id || val.id || '');
    return String(val);
};

const fetchGroupExpenses = async () => {
    const gid = cleanId(props.groupId);
    if (!gid) return;

    loading.value = true;
    error.value = null;

    try {
        const res = await expenseService.getExpenses({
            group_id: gid,
            per_page: 100,
        });

        const raw = res.data?.data;
        expenses.value = Array.isArray(raw) ? raw : [];
    } catch (err) {
        console.error('Error fetching group expenses:', err);
        error.value = err.response?.data?.message || 'មិនអាចទាញយកបញ្ជីចំណាយរបស់ក្រុមបានទេ!';
    } finally {
        loading.value = false;
    }
};

const totalByCurrency = computed(() => {
    return expenses.value.reduce((acc, item) => {
        const curr = String(item.currency || 'KHR').toUpperCase();
        const amt = Number(item.total_amount ?? item.amount ?? 0);
        acc[curr] = (acc[curr] || 0) + amt;
        return acc;
    }, {});
});

const resolvePayerName = (item) => {
    return (
        item.payer?.username ||
        item.payer?.name ||
        item.paid_by_user?.username ||
        item.paid_by_user?.name ||
        (typeof item.paid_by === 'object' ? item.paid_by?.username || item.paid_by?.name : item.payer_name) ||
        'សមាជិក'
    );
};

const resolveCategoryName = (item) => {
    return item.category?.name || item.category_name || 'ផ្សេងៗ';
};

watch(
    () => props.groupId,
    () => {
        fetchGroupExpenses();
    },
);

onMounted(() => {
    fetchGroupExpenses();
});
</script>

<template>
    <div class="space-y-4">
        <!-- Header & Summary -->
        <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div class="flex items-center gap-2.5">
                <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <Receipt class="h-5 w-5" />
                </div>
                <div>
                    <h3 class="text-sm font-bold text-slate-900">ប្រតិបត្តិការចំណាយក្នុងក្រុម</h3>
                    <p class="text-xs text-slate-500">សរុប {{ expenses.length }} ប្រតិបត្តិការ</p>
                </div>
            </div>

            <!-- Totals Badge -->
            <div v-if="expenses.length > 0" class="flex flex-wrap items-center gap-2">
                <span
                    v-for="(total, curr) in totalByCurrency"
                    :key="curr"
                    class="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-800 tabular-nums"
                >
                    សរុប៖ {{ formatCurrency(total, curr) }}
                </span>
            </div>
        </div>

        <!-- Error State -->
        <div v-if="error" class="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700">
            {{ error }}
        </div>

        <!-- Loading Skeleton -->
        <div v-else-if="loading" class="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div v-for="n in 4" :key="n" class="h-12 animate-pulse rounded-xl bg-slate-100"></div>
        </div>

        <!-- Read-Only Expense Table -->
        <div v-else-if="expenses.length > 0" class="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div class="overflow-x-auto">
                <table class="w-full border-collapse text-left">
                    <thead>
                        <tr class="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-600">
                            <th class="px-4 py-3 text-center">ល.រ</th>
                            <th class="px-4 py-3">កាលបរិច្ឆេទ</th>
                            <th class="px-4 py-3">បរិយាយចំណាយ</th>
                            <th class="px-4 py-3">ប្រភេទ</th>
                            <th class="px-4 py-3">អ្នកបង់ប្រាក់</th>
                            <th class="px-4 py-3">ប្រភពប្រាក់</th>
                            <th class="px-4 py-3 text-center">ស្ថានភាព</th>
                            <th class="px-4 py-3 text-right">ចំនួនទឹកប្រាក់</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100 text-xs sm:text-sm">
                        <tr v-for="(item, index) in expenses" :key="cleanId(item._id || item.id) || index" class="hover:bg-slate-50/70">
                            <td class="px-4 py-3 text-center text-slate-400">{{ index + 1 }}</td>
                            <td class="whitespace-nowrap px-4 py-3 text-slate-600">
                                <span class="inline-flex items-center gap-1.5">
                                    <Calendar class="h-3.5 w-3.5 text-slate-400" />
                                    {{ formatShortDate(item.paid_at || item.created_at) }}
                                </span>
                            </td>
                            <td class="px-4 py-3 font-semibold text-slate-900">
                                {{ item.title || item.description || '—' }}
                            </td>
                            <td class="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                                {{ resolveCategoryName(item) }}
                            </td>
                            <td class="whitespace-nowrap px-4 py-3 text-xs font-medium text-slate-700">
                                {{ resolvePayerName(item) }}
                            </td>
                            <td class="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                                <span v-if="item.wallet_id" class="inline-flex items-center gap-1 font-medium text-indigo-600">
                                    <Wallet class="h-3.5 w-3.5" />
                                    Wallet
                                </span>
                                <span v-else class="inline-flex items-center gap-1 text-slate-600">
                                    <Banknote class="h-3.5 w-3.5 text-slate-400" />
                                    សាច់ប្រាក់
                                </span>
                            </td>
                            <td class="whitespace-nowrap px-4 py-3 text-center">
                                <span
                                    v-if="item.wallet_id || item.is_wallet_paid || item.is_personal_only || item.is_settled"
                                    class="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700"
                                >
                                    <CheckCircle2 class="h-3 w-3" />
                                    ទូទាត់រួច
                                </span>

                                <span
                                    v-else-if="item.relation_type === 'YOU_OWE' && item.my_is_settled"
                                    class="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700"
                                >
                                    <CheckCircle2 class="h-3 w-3" />
                                    អ្នកបានសងរួច
                                </span>

                                <span
                                    v-else-if="
                                        item.debtors_count > 1 && item.debtors_settled_count > 0 && item.debtors_settled_count < item.debtors_count
                                    "
                                    class="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700"
                                >
                                    <Clock class="h-3 w-3" />
                                    សងបាន {{ item.debtors_settled_count }}/{{ item.debtors_count }}
                                </span>

                                <span
                                    v-else
                                    class="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700"
                                >
                                    <Clock class="h-3 w-3" />
                                    មិនទាន់ទូទាត់
                                </span>
                            </td>
                            <td class="whitespace-nowrap px-4 py-3 text-right font-bold text-slate-900 tabular-nums">
                                {{ formatCurrency(item.total_amount ?? item.amount ?? 0, item.currency || 'KHR') }}
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Empty State -->
        <div v-else class="rounded-2xl border border-slate-200 bg-white py-12 text-center text-xs text-slate-500">
            មិនទាន់មានប្រតិបត្តិការចំណាយនៅក្នុងក្រុមនេះនៅឡើយទេ។
        </div>
    </div>
</template>
