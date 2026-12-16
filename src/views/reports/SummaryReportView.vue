<script setup>
import { computed, onMounted, ref } from 'vue';
import { useAuthStore } from '@/stores/authStore';
import { useSummaryReport } from '@/composables/useSummaryReport';
import { exportDetailReportToPdf } from '@/utils/exportPdf';
import { formatNumber } from '@/utils/formatters';
import { showAlert } from '@/utils/alert';
import ReportPrintHeader from '@/components/reports/ReportPrintHeader.vue';
import ReportFilterBar from '@/components/reports/ReportFilterBar.vue';
import ReportStatCards from '@/components/reports/ReportStatCards.vue';
import ReportChartsSection from '@/components/reports/ReportChartsSection.vue';
import ReportCategory from '@/components/reports/ReportCategory.vue';
import ReportSkeleton from '@/components/reports/ReportSkeleton.vue';

const authStore = useAuthStore();
const username = computed(() => authStore.user?.username || authStore.user?.name || 'អ្នកប្រើប្រាស់');
const chartsContainerRef = ref(null);

const {
    loading,
    error,
    activePeriod,
    selectedDate,
    reportData,
    totals,
    enrichedCategories,
    barChartData,
    barChartOptions,
    doughnutChartData,
    doughnutChartOptions,
    fetchSummaryReport,
} = useSummaryReport();

const handlePrint = () => window.print();

const handleExportPdf = () => {
    const categories = enrichedCategories.value || [];
    const grandTotal = Number(totals.value?.grandTotal || 0);

    if (categories.length === 0 && grandTotal <= 0) {
        showAlert.toastError('មិនមានទិន្នន័យសម្រាប់ទាញយកជា PDF ទេ!');
        return;
    }

    // ទាញយករូបភាពក្រាហ្វិកពី <canvas> (ប្រសិនបើមានបង្ហាញលើអេក្រង់)
    const chartImages = [];
    if (chartsContainerRef.value) {
        const canvases = chartsContainerRef.value.querySelectorAll('canvas');
        const chartTitles = ['និន្នាការចំណាយតាមកាលបរិច្ឆេទ', 'សមាមាត្រចំណាយតាមប្រភេទ'];
        canvases.forEach((canvas, idx) => {
            try {
                chartImages.push({
                    title: chartTitles[idx] || `ក្រាហ្វិកទី ${idx + 1}`,
                    dataUrl: canvas.toDataURL('image/png'),
                });
            } catch {
                // រំលងប្រសិនបើ canvas មិនទាន់ render
            }
        });
    }

    const ok = exportDetailReportToPdf({
        title: 'របាយការណ៍សង្ខេបចំណាយ (Summary Report)',
        subtitle: reportData.value?.labelText || '',
        summaryItems: [
            {
                label: 'ចំណាយសរុបរួម',
                value: `${formatNumber(grandTotal)} KHR`,
            },
            {
                label: 'ចំណាយផ្ទាល់ខ្លួន',
                value: `${formatNumber(totals.value?.personalTotal || totals.value?.personal || 0)} KHR`,
            },
            {
                label: 'ចំណាយក្នុងក្រុម',
                value: `${formatNumber(totals.value?.groupTotal || totals.value?.group || 0)} KHR`,
            },
        ],
        chartImages,
        columns: [
            {
                key: 'name',
                label: 'ប្រភេទចំណាយ (Category)',
                format: (val, row) => val || row.category_name || 'ផ្សេងៗ',
            },
            {
                key: 'count',
                label: 'ចំនួនប្រតិបត្តិការ',
                align: 'center',
                format: (val, row) => `${val ?? row.transaction_count ?? 0} ដង`,
            },
            {
                key: 'percentage',
                label: 'ភាគរយ (%)',
                align: 'right',
                format: (val, row) => {
                    const pct = val ?? (grandTotal > 0 ? (((row.total || row.amount || 0) / grandTotal) * 100).toFixed(1) : 0);
                    return `${pct}%`;
                },
            },
            {
                key: 'total',
                label: 'ទឹកប្រាក់សរុប',
                align: 'right',
                bold: true,
                format: (val, row) => `${formatNumber(val ?? row.amount ?? 0)} KHR`,
            },
        ],
        rows: categories,
        exportedBy: username.value,
    });

    if (!ok) {
        showAlert.toastError('សូមអនុញ្ញាតឱ្យ Browser បើក Pop-up ដើម្បីទាញយក PDF!');
    }
};

onMounted(() => {
    fetchSummaryReport();
});
</script>

<template>
    <div class="space-y-6">
        <!-- Print Header -->
        <ReportPrintHeader :label-text="reportData.labelText" :username="username" />

        <!-- Filter Period (Daily / Weekly / Monthly) + Print -->
        <ReportFilterBar
            v-model:active-period="activePeriod"
            v-model:selected-date="selectedDate"
            @export-pdf="handleExportPdf"
            @print="handlePrint"
        />

        <!-- Error Alert -->
        <div v-if="error" class="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {{ error }}
        </div>

        <!-- Skeleton Loading -->
        <ReportSkeleton v-if="loading" />

        <template v-else>
            <!-- Summary Cards -->
            <ReportStatCards :totals="totals" />

            <!-- Charts Section (Bar Chart + Doughnut Chart) -->
            <div ref="chartsContainerRef">
                <ReportChartsSection
                    :label-text="reportData.labelText"
                    :bar-chart-data="barChartData"
                    :bar-chart-options="barChartOptions"
                    :doughnut-chart-data="doughnutChartData"
                    :doughnut-chart-options="doughnutChartOptions"
                    :has-data="totals.grandTotal > 0"
                />
            </div>

            <!-- Summary by Category & Group -->
            <ReportCategory :categories="enrichedCategories" :label-text="reportData.labelText" />
        </template>
    </div>
</template>
