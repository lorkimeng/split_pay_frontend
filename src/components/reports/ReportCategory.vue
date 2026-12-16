<script setup>
import { Users, User, Receipt } from "lucide-vue-next";
import { formatCurrency } from "@/utils/formatters";
import BaseCard from "@/components/common/BaseCard.vue";

defineProps({
    categories: { type: Array, default: () => [] },
    labelText: { type: String, default: "" },
});
</script>

<template>
    <BaseCard
        title="សង្ខេបចំណាយតាមក្រុម និងផ្ទាល់ខ្លួន"
        :subtitle="labelText"
        no-padding
    >
        <div v-if="categories.length > 0" class="divide-y divide-slate-100">
            <div v-for="cat in categories" :key="cat.name" class="px-5 py-4">
                <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2.5">
                        <span
                            :class="[
                                'inline-flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold',
                                cat.scope === 'group'
                                    ? 'bg-sky-50 text-sky-600'
                                    : 'bg-emerald-50 text-emerald-600',
                            ]"
                        >
                            <Users
                                v-if="cat.scope === 'group'"
                                class="h-4 w-4"
                            />
                            <User v-else class="h-4 w-4" />
                        </span>
                        <div>
                            <p class="text-sm font-bold text-slate-900">
                                {{ cat.name }}
                            </p>
                            <p class="text-[11px] text-slate-500">
                                {{
                                    cat.scope === "group"
                                        ? "ចំណាយតាមក្រុម"
                                        : "ចំណាយផ្ទាល់ខ្លួន"
                                }}
                                - {{ cat.count }} ប្រតិបត្តិការ
                            </p>
                        </div>
                    </div>

                    <div class="text-right">
                        <p
                            class="text-sm font-bold text-slate-900 tabular-nums"
                        >
                            {{ formatCurrency(cat.my_share) }}
                            <span
                                class="ml-1 text-xs font-semibold text-slate-400"
                            >
                                ({{ cat.percentage }}%)
                            </span>
                        </p>
                        <p class="text-[11px] text-slate-400 tabular-nums">
                            វិក្កយបត្រសរុប៖
                            {{ formatCurrency(cat.bill_total) }}
                        </p>
                    </div>
                </div>

                <div
                    class="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100"
                >
                    <div
                        :class="[
                            'h-full rounded-full transition-all duration-300',
                            cat.scope === 'group'
                                ? 'bg-sky-500'
                                : 'bg-emerald-500',
                        ]"
                        :style="{ width: `${cat.percentage}%` }"
                    />
                </div>
            </div>
        </div>

        <div
            v-else
            class="flex flex-col items-center justify-center py-12 text-center"
        >
            <div
                class="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400"
            >
                <Receipt class="h-6 w-6" />
            </div>
            <p class="mt-3 text-sm font-semibold text-slate-700">
                មិនមានទិន្នន័យចំណាយក្នុងរយៈពេលនេះទេ
            </p>
            <p class="mt-1 text-xs text-slate-400">
                សាកល្បងជ្រើសរើសថ្ងៃ ឬខែផ្សេងទៀតនៅលើប្រតិទិនខាងលើ។
            </p>
        </div>
    </BaseCard>
</template>
