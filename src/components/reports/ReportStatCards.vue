<script setup>
import { Receipt, Users, User, Wallet } from "lucide-vue-next";
import { formatCurrency } from "@/utils/formatters";
import StatCard from "@/components/common/StatCard.vue";

defineProps({
    totals: {
        type: Object,
        required: true,
    },
});
</script>

<template>
    <div
        class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 print:grid-cols-4 print:gap-2"
    >
        <StatCard
            label="ចំណាយសរុបរបស់ខ្ញុំ"
            :value="formatCurrency(totals.grandTotal)"
            :icon="Receipt"
            tone="amber"
        >
            <template #footer>
                សរុប {{ totals.txCount }} ប្រតិបត្តិការ
            </template>
        </StatCard>

        <StatCard
            label="ចំណាយតាមក្រុម"
            :value="formatCurrency(totals.groupTotal)"
            :icon="Users"
            tone="indigo"
        >
            <template #footer>
                {{
                    totals.grandTotal > 0
                        ? Math.round(
                              (totals.groupTotal / totals.grandTotal) * 100,
                          )
                        : 0
                }}% នៃចំណាយសរុប
            </template>
        </StatCard>

        <StatCard
            label="ចំណាយផ្ទាល់ខ្លួន"
            :value="formatCurrency(totals.personalTotal)"
            :icon="User"
            tone="emerald"
        >
            <template #footer>
                {{
                    totals.grandTotal > 0
                        ? Math.round(
                              (totals.personalTotal / totals.grandTotal) * 100,
                          )
                        : 0
                }}% នៃចំណាយសរុប
            </template>
        </StatCard>

        <StatCard
            label="ដកចេញពី Wallet"
            :value="formatCurrency(totals.walletTotal)"
            :icon="Wallet"
            tone="slate"
        >
            <template #footer>
                សាច់ប្រាក់ផ្ទាល់៖
                {{
                    formatCurrency(
                        Math.max(0, totals.grandTotal - totals.walletTotal),
                    )
                }}
            </template>
        </StatCard>
    </div>
</template>
