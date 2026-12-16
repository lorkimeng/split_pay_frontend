import { ref, computed, watch } from "vue";
import reportService from "@/services/reportService";
import { formatCurrency } from "@/utils/formatters";

export function useSummaryReport() {
    const loading = ref(true);
    const error = ref(null);

    const activePeriod = ref("monthly"); // 'daily' | 'weekly' | 'monthly'
    const selectedDate = ref(new Date().toISOString().slice(0, 10));

    const reportData = ref({
        period: "monthly",
        currency: "KHR",
        labelText: "",
        chartLabels: [],
        groupSeries: [],
        personalSeries: [],
        categories: [],
    });

    const fetchSummaryReport = async () => {
        loading.value = true;
        error.value = null;

        try {
            const response = await reportService.getSummary({
                period: activePeriod.value,
                date: selectedDate.value,
                currency: "KHR",
            });

            const payload = response.data?.data || {};
            reportData.value = {
                period: payload.period || activePeriod.value,
                currency: payload.currency || "KHR",
                labelText: payload.labelText || "",
                chartLabels: Array.isArray(payload.chartLabels)
                    ? payload.chartLabels
                    : [],
                groupSeries: Array.isArray(payload.groupSeries)
                    ? payload.groupSeries
                    : [],
                personalSeries: Array.isArray(payload.personalSeries)
                    ? payload.personalSeries
                    : [],
                categories: Array.isArray(payload.categories)
                    ? payload.categories
                    : [],
            };
        } catch (err) {
            error.value =
                err.response?.data?.message ||
                "មានបញ្ហាក្នុងការទាញយកទិន្នន័យរបាយការណ៍សង្ខេប!";
        } finally {
            loading.value = false;
        }
    };

    // Fetch report data when period or date changes
    watch([activePeriod, selectedDate], () => {
        fetchSummaryReport();
    });

    // Calculate totals for 4 StatCards
    const totals = computed(() => {
        const list = reportData.value.categories;
        const grandTotal = list.reduce(
            (sum, c) => sum + Number(c.my_share || 0),
            0,
        );
        const groupTotal = list
            .filter((c) => c.scope === "group")
            .reduce((sum, c) => sum + Number(c.my_share || 0), 0);
        const personalTotal = list
            .filter((c) => c.scope === "personal")
            .reduce((sum, c) => sum + Number(c.my_share || 0), 0);
        const walletTotal = list.reduce(
            (sum, c) => sum + Number(c.wallet_used || 0),
            0,
        );
        const txCount = list.reduce((sum, c) => sum + Number(c.count || 0), 0);

        return { grandTotal, groupTotal, personalTotal, walletTotal, txCount };
    });

    // Fetch enriched categories with percentage
    const enrichedCategories = computed(() => {
        const base = totals.value.grandTotal || 1;
        return [...reportData.value.categories]
            .sort((a, b) => Number(b.my_share || 0) - Number(a.my_share || 0))
            .map((item) => ({
                ...item,
                percentage:
                    totals.value.grandTotal > 0
                        ? Math.round((Number(item.my_share || 0) / base) * 100)
                        : 0,
            }));
    });

    // Fetch Bar Chart data
    const barChartData = computed(() => ({
        labels: reportData.value.chartLabels,
        datasets: [
            {
                label: "ចំណាយតាមក្រុម",
                backgroundColor: "#0284c7",
                borderRadius: 6,
                data: reportData.value.groupSeries,
            },
            {
                label: "ចំណាយផ្ទាល់ខ្លួន",
                backgroundColor: "#059669",
                borderRadius: 6,
                data: reportData.value.personalSeries,
            },
        ],
    }));

    const barChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        plugins: {
            legend: {
                position: "top",
                labels: {
                    usePointStyle: true,
                    boxWidth: 8,
                    font: { family: "'Kantumruy Pro', sans-serif", size: 12 },
                },
            },
            tooltip: {
                callbacks: {
                    label: (ctx) =>
                        `${ctx.dataset.label}: ${formatCurrency(ctx.raw)}`,
                },
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: { color: "#f1f5f9" },
                ticks: {
                    font: { size: 11 },
                    callback: (val) => `${(val / 1000).toLocaleString()}k ៛`,
                },
            },
            x: {
                grid: { display: false },
                ticks: {
                    font: { family: "'Kantumruy Pro', sans-serif", size: 11 },
                },
            },
        },
    };

    // Fetch Doughnut Chart data
    const doughnutChartData = computed(() => ({
        labels: ["ចំណាយតាមក្រុម (Group)", "ចំណាយផ្ទាល់ខ្លួន (Personal)"],
        datasets: [
            {
                backgroundColor: ["#0284c7", "#059669"],
                borderWidth: 0,
                hoverOffset: 4,
                data: [totals.value.groupTotal, totals.value.personalTotal],
            },
        ],
    }));

    const doughnutChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        cutout: "66%",
        plugins: {
            legend: {
                position: "bottom",
                labels: {
                    usePointStyle: true,
                    padding: 16,
                    font: { family: "'Kantumruy Pro', sans-serif", size: 12 },
                },
            },
            tooltip: {
                callbacks: {
                    label: (ctx) => `${ctx.label}: ${formatCurrency(ctx.raw)}`,
                },
            },
        },
    };

    return {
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
    };
}
