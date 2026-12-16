<script setup>
import { computed, onMounted } from 'vue';
import { useAuthStore } from '@/stores/authStore';
import { useDetailReport } from '@/composables/useDetailReport';
import { exportDetailReportToPdf } from '@/utils/exportPdf';
import { formatCurrency, formatShortDate } from '@/utils/formatters';
import { showAlert } from '@/utils/alert';
import DetailReportActionBar from '@/components/reports/DetailReportActionBar.vue';
import DetailReportPrintHeader from '@/components/reports/DetailReportPrintHeader.vue';
import DetailReportFilterBar from '@/components/reports/DetailReportFilterBar.vue';
import DetailReportTable from '@/components/reports/DetailReportTable.vue';

const authStore = useAuthStore();
const username = computed(() => authStore.user?.username || authStore.user?.name || 'អ្នកប្រើប្រាស់');

const {
    loading,
    error,
    activePeriod,
    activeScope,
    selectedGroupId,
    selectedDate,
    groupsList,
    periodLabel,
    filteredList,
    totalMyShare,
    totalBillAmount,
    fetchDetailReport,
} = useDetailReport();

const handlePrint = () => window.print();

const selectedGroupName = computed(() => {
    if (activeScope.value === 'personal') return 'ផ្ទាល់ខ្លួន';
    if (!selectedGroupId.value) return 'ក្រុមទាំងអស់';
    const found = (groupsList.value || []).find((g) => String(g._id?.$oid || g._id || g.id) === String(selectedGroupId.value));
    return found?.name || 'ចំណាយក្រុម';
});

const handleExportPdf = () => {
    const items = filteredList.value || [];
    if (items.length === 0) {
        showAlert.toastError('មិនមានទិន្នន័យសម្រាប់ទាញយកជា PDF ទេ!');
        return;
    }

    const ok = exportDetailReportToPdf({
        title: 'តារាងប្រតិបត្តិការចំណាយលម្អិត',
        subtitle: `${periodLabel.value || ''} • ${selectedGroupName.value} (${items.length} ប្រតិបត្តិការ)`,
        summaryItems: [
            {
                label: 'ចំនួនប្រតិបត្តិការ',
                value: `${items.length} ប្រតិបត្តិការ`,
            },
            {
                label: 'ចំណែករបស់ខ្ញុំសរុប',
                value: formatCurrency(totalMyShare.value || 0),
            },
            {
                label: 'វិក្កយបត្រសរុប',
                value: formatCurrency(totalBillAmount.value || 0),
            },
        ],
        columns: [
            {
                key: 'paid_at',
                label: 'កាលបរិច្ឆេទ',
                format: (val) => formatShortDate(val),
            },
            {
                key: 'title',
                label: 'បរិយាយចំណាយ',
                bold: true,
                format: (val) => val || '—',
            },
            {
                key: 'group_name',
                label: 'ក្រុម / ប្រភេទ',
                format: (val, row) => val || (row.scope === 'group' ? 'ចំណាយក្រុម' : 'ផ្ទាល់ខ្លួន'),
            },
            {
                key: 'paid_by',
                label: 'អ្នកបង់ប្រាក់',
                format: (val) => val || '—',
            },
            {
                key: 'from_wallet',
                label: 'ប្រភពប្រាក់',
                format: (val) => (val ? 'Wallet' : 'សាច់ប្រាក់'),
            },
            {
                key: 'my_share',
                label: 'ចំណែករបស់ខ្ញុំ',
                align: 'right',
                bold: true,
                format: (val) => formatCurrency(val || 0),
            },
            {
                key: 'total_amount',
                label: 'វិក្កយបត្រសរុប',
                align: 'right',
                format: (val) => formatCurrency(val || 0),
            },
        ],
        rows: items,
        footerRow: {
            label: 'សរុបរួមទាំងអស់៖',
            colSpan: 6, // ល.រ (1) + 5 columns ខាងឆ្វេង
            values: [formatCurrency(totalMyShare.value || 0), formatCurrency(totalBillAmount.value || 0)],
        },
        exportedBy: username.value,
    });

    if (!ok) {
        showAlert.toastError('សូមអនុញ្ញាតឱ្យ Browser បើក Pop-up ដើម្បីទាញយក PDF!');
    }
};

onMounted(() => {
    fetchDetailReport();
});
</script>

<template>
    <div class="space-y-6">
        <!-- Export PDF & Print -->
        <DetailReportActionBar :disabled="loading || filteredList.length === 0" @export-pdf="handleExportPdf" @print="handlePrint" />

        <!-- Header Print -->
        <DetailReportPrintHeader :period-label="periodLabel" :username="username" />

        <!-- Filter -->
        <DetailReportFilterBar
            v-model:active-period="activePeriod"
            v-model:active-scope="activeScope"
            v-model:selected-group-id="selectedGroupId"
            v-model:selected-date="selectedDate"
            :groups-list="groupsList"
        />

        <!-- Error Alert -->
        <div v-if="error" class="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {{ error }}
        </div>

        <!-- Detail Table Row -->
        <DetailReportTable
            :items="filteredList"
            :period-label="periodLabel"
            :total-my-share="totalMyShare"
            :total-bill-amount="totalBillAmount"
            :loading="loading"
        />
    </div>
</template>
