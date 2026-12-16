<script setup>
import { Wallet, ChevronRight, Calendar, Tag, Receipt } from "lucide-vue-next";
import { formatCurrency, formatShortDate } from "@/utils/formatters";
import BaseButton from "@/components/common/BaseButton.vue";
import BaseCard from "@/components/common/BaseCard.vue";

defineProps({
    expenses: { type: Array, default: () => [] },
});

const emit = defineEmits(["view-all"]);
</script>

<template>
    <BaseCard
        title="ការចំណាយថ្មីៗ"
        subtitle="ប្រតិបត្តិការចំណាយចុងក្រោយដែលពាក់ព័ន្ធនឹងអ្នក"
        no-padding
        class="lg:col-span-7"
    >
        <template #action>
            <BaseButton variant="ghost" size="sm" @click="emit('view-all')">
                <span>មើលទាំងអស់</span>
                <ChevronRight class="h-4 w-4" />
            </BaseButton>
        </template>

        <div v-if="expenses.length > 0" class="divide-y divide-slate-100">
            <div
                v-for="item in expenses"
                :key="item.id"
                class="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50/70"
            >
                <div class="flex min-w-0 items-center gap-3.5">
                    <div
                        :class="[
                            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                            item.from_wallet
                                ? 'bg-indigo-50 text-indigo-600'
                                : item.is_p2p
                                  ? 'bg-amber-50 text-amber-600'
                                  : 'bg-emerald-50 text-emerald-600',
                        ]"
                    >
                        <Wallet v-if="item.from_wallet" class="h-5 w-5" />
                        <Tag v-else class="h-5 w-5" />
                    </div>

                    <div class="min-w-0">
                        <p
                            class="truncate text-sm font-semibold text-slate-900"
                        >
                            {{ item.title }}
                        </p>
                        <div
                            class="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500"
                        >
                            <span class="font-medium text-slate-600">
                                {{ item.group_name }}
                            </span>
                            <span>•</span>
                            <span>ចំណាយដោយ {{ item.paid_by }}</span>
                            <span>•</span>
                            <span class="inline-flex items-center gap-1">
                                <Calendar class="h-3 w-3" />
                                {{ formatShortDate(item.paid_at) }}
                            </span>
                        </div>
                    </div>
                </div>

                <div class="shrink-0 text-right">
                    <p class="text-sm font-bold text-slate-900 tabular-nums">
                        {{ formatCurrency(item.my_share) }}
                    </p>
                    <p class="text-[11px] text-slate-400 tabular-nums">
                        សរុប {{ formatCurrency(item.total_amount) }}
                    </p>
                </div>
            </div>
        </div>

        <div
            v-else
            class="flex flex-col items-center justify-center py-12 text-center"
        >
            <div
                class="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400"
            >
                <Receipt class="h-5 w-5" />
            </div>
            <p class="mt-2.5 text-xs font-semibold text-slate-600">
                មិនទាន់មានប្រតិបត្តិការចំណាយថ្មីៗទេ
            </p>
        </div>
    </BaseCard>
</template>
