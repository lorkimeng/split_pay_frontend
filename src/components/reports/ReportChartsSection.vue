<script setup>
import { BarChart3, PieChart } from "lucide-vue-next";
import {
    Chart as ChartJS,
    Title,
    Tooltip,
    Legend,
    BarElement,
    CategoryScale,
    LinearScale,
    ArcElement,
} from "chart.js";
import { Bar, Doughnut } from "vue-chartjs";
import BaseCard from "@/components/common/BaseCard.vue";

ChartJS.register(
    Title,
    Tooltip,
    Legend,
    BarElement,
    CategoryScale,
    LinearScale,
    ArcElement,
);

defineProps({
    labelText: { type: String, default: "" },
    barChartData: { type: Object, required: true },
    barChartOptions: { type: Object, required: true },
    doughnutChartData: { type: Object, required: true },
    doughnutChartOptions: { type: Object, required: true },
    hasData: { type: Boolean, default: false },
});
</script>

<template>
    <div
        class="grid grid-cols-1 gap-6 lg:grid-cols-12 print:grid-cols-12 print:gap-3"
    >
        <!-- Bar Chart: Expense Comparison Over Time -->
        <BaseCard
            title="ក្រាហ្វិកវិភាគនិន្នាការចំណាយ"
            :subtitle="labelText"
            class="lg:col-span-8 print:col-span-8"
        >
            <template #action>
                <BarChart3 class="h-5 w-5 text-slate-400 print:hidden" />
            </template>

            <div class="h-64 w-full sm:h-72 print:h-56">
                <Bar :data="barChartData" :options="barChartOptions" />
            </div>
        </BaseCard>

        <!-- Doughnut Chart: Group vs Personal -->
        <BaseCard
            title="សមាមាត្រតាមប្រភេទ"
            subtitle="តាមក្រុម ធៀបនឹង ផ្ទាល់ខ្លួន"
            class="lg:col-span-4 print:col-span-4"
        >
            <template #action>
                <PieChart class="h-5 w-5 text-slate-400 print:hidden" />
            </template>

            <div
                v-if="hasData"
                class="flex h-64 w-full items-center justify-center sm:h-72 print:h-56"
            >
                <Doughnut
                    :data="doughnutChartData"
                    :options="doughnutChartOptions"
                />
            </div>
            <div
                v-else
                class="flex h-64 w-full items-center justify-center text-xs text-slate-400 sm:h-72"
            >
                មិនទាន់មានទិន្នន័យចំណាយក្នុងរយៈពេលនេះទេ
            </div>
        </BaseCard>
    </div>
</template>
