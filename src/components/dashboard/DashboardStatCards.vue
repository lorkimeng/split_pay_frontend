<script setup>
import { Users, Receipt, ArrowDownLeft, ArrowUpRight } from "lucide-vue-next";
import { formatCurrency } from "@/utils/formatters";
import StatCard from "@/components/common/StatCard.vue";

defineProps({
    stats: { type: Object, required: true },
    monthLabel: { type: String, default: "ខែបច្ចុប្បន្ន" },
});
</script>

<template>
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
            label="ចំនួនក្រុមសរុប"
            :value="stats.total_groups"
            unit="ក្រុម"
            :icon="Users"
            tone="indigo"
        >
            <template #footer>
                បង្កើតផ្ទាល់
                <span class="font-semibold text-slate-700">{{
                    stats.created_groups
                }}</span>
                - សមាជិក
                <span class="font-semibold text-slate-700">{{
                    stats.joined_groups
                }}</span>
            </template>
        </StatCard>

        <StatCard
            label="ចំណាយសរុបរបស់ខ្ញុំ"
            :value="formatCurrency(stats.total_consumed)"
            :icon="Receipt"
            tone="amber"
        >
            <template #footer>ប្រចាំ{{ monthLabel }}</template>
        </StatCard>

        <StatCard
            label="ចំណាយត្រូវទទួលបាន"
            :value="`+ ${formatCurrency(stats.total_owed_to_me)}`"
            :icon="ArrowDownLeft"
            tone="emerald"
        >
            <template #footer>
                <span class="text-emerald-700/80">
                    ប្រាក់ត្រូវទទួលក្នុង{{ monthLabel }}
                </span>
            </template>
        </StatCard>

        <StatCard
            label="ចំណាយត្រូវទូទាត់សង"
            :value="`- ${formatCurrency(stats.total_i_owe)}`"
            :icon="ArrowUpRight"
            tone="rose"
        >
            <template #footer>
                <span class="text-rose-700/80">
                    ប្រាក់ត្រូវទូទាត់សងក្នុង{{ monthLabel }}
                </span>
            </template>
        </StatCard>
    </div>
</template>
