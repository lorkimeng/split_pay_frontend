<script setup>
import { Receipt, Wallet, ArrowDownLeft, ArrowUpRight } from "lucide-vue-next";
import { formatNumber } from "@/utils/formatters";
import BaseCard from "@/components/common/BaseCard.vue";

defineProps({
    stats: {
        type: Object,
        required: true,
    },
});
</script>

<template>
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <!-- Total expenses -->
        <BaseCard>
            <div class="flex items-center justify-between">
                <div>
                    <p class="text-xs font-medium text-slate-500">
                        Total expenses ({{ stats.count }} transactions)
                    </p>
                    <p class="mt-1.5 text-lg font-bold text-slate-900">
                        {{ formatNumber(stats.totalAmount) }}
                    </p>
                </div>
                <div
                    class="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700"
                >
                    <Receipt class="h-5 w-5" />
                </div>
            </div>
        </BaseCard>

        <!-- 2. Wallet paid amount -->
        <BaseCard>
            <div class="flex items-center justify-between">
                <div>
                    <p class="text-xs font-medium text-slate-500">
                        កាត់ចេញពីកាបូប (Wallet)
                    </p>
                    <p class="mt-1.5 text-lg font-bold text-indigo-600">
                        {{ formatNumber(stats.walletPaidAmount) }}
                    </p>
                </div>
                <div
                    class="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"
                >
                    <Wallet class="h-5 w-5" />
                </div>
            </div>
        </BaseCard>

        <!-- 3. Owed to you -->
        <BaseCard>
            <div class="flex items-center justify-between">
                <div>
                    <p class="text-xs font-medium text-slate-500">
                        គេជំពាក់យើង (Owed to You)
                    </p>
                    <p class="mt-1.5 text-lg font-bold text-emerald-600">
                        +{{ formatNumber(stats.owedToYouAmount) }}
                    </p>
                </div>
                <div
                    class="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"
                >
                    <ArrowDownLeft class="h-5 w-5" />
                </div>
            </div>
        </BaseCard>

        <!-- 4. You owe -->
        <BaseCard>
            <div class="flex items-center justify-between">
                <div>
                    <p class="text-xs font-medium text-slate-500">
                        យើងជំពាក់គេ (You Owe)
                    </p>
                    <p class="mt-1.5 text-lg font-bold text-rose-600">
                        -{{ formatNumber(stats.youOweAmount) }}
                    </p>
                </div>
                <div
                    class="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600"
                >
                    <ArrowUpRight class="h-5 w-5" />
                </div>
            </div>
        </BaseCard>
    </div>
</template>
