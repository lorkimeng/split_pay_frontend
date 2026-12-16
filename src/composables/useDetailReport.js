import { ref, computed, watch } from "vue";
import reportService from "@/services/reportService";
import { showAlert } from "@/utils/alert";

export function useDetailReport() {
    const loading = ref(true);
    const error = ref(null);

    const activePeriod = ref("monthly"); // 'daily' | 'weekly' | 'monthly'
    const activeScope = ref("all"); // 'all' | 'group' | 'personal'
    const selectedGroupId = ref("all");
    const selectedDate = ref(new Date().toISOString().slice(0, 10));
    const searchQuery = ref("");

    const groupsList = ref([]);
    const transactions = ref([]);
    const apiLabelText = ref("");

    const periodLabel = computed(() => {
        if (apiLabelText.value) return apiLabelText.value;
        if (activePeriod.value === "daily")
            return `ប្រចាំថ្ងៃ (${selectedDate.value})`;
        if (activePeriod.value === "weekly")
            return `ប្រចាំសប្តាហ៍ (${selectedDate.value})`;
        return `ប្រចាំខែ (${selectedDate.value.slice(0, 7)})`;
    });

    const fetchDetailReport = async () => {
        loading.value = true;
        error.value = null;

        try {
            const response = await reportService.getDetail({
                period: activePeriod.value,
                date: selectedDate.value,
                scope: activeScope.value,
                group_id:
                    activeScope.value === "group"
                        ? selectedGroupId.value
                        : "all",
                currency: "KHR",
            });

            const payload = response.data?.data || {};
            apiLabelText.value = payload.labelText || "";
            groupsList.value = Array.isArray(payload.groups)
                ? payload.groups
                : [];
            transactions.value = Array.isArray(payload.transactions)
                ? payload.transactions
                : [];
        } catch (err) {
            error.value =
                err.response?.data?.message ||
                "មានបញ្ហាក្នុងការទាញយកទិន្នន័យរបាយការណ៍លម្អិត!";
        } finally {
            loading.value = false;
        }
    };

    // Set selectedGroupId to 'all' when scope changes away from 'group'
    watch(activeScope, (newScope) => {
        if (newScope !== "group") {
            selectedGroupId.value = "all";
        }
    });

    // Fetch new data when filters change
    watch([activePeriod, selectedDate, activeScope, selectedGroupId], () => {
        fetchDetailReport();
    });

    // Filter by searchQuery on frontend
    const filteredList = computed(() => {
        const q = searchQuery.value.trim().toLowerCase();
        if (!q) return transactions.value;

        return transactions.value.filter(
            (t) =>
                t.title.toLowerCase().includes(q) ||
                t.group_name.toLowerCase().includes(q) ||
                t.paid_by.toLowerCase().includes(q),
        );
    });

    const totalMyShare = computed(() =>
        filteredList.value.reduce((s, t) => s + Number(t.my_share || 0), 0),
    );

    const totalBillAmount = computed(() =>
        filteredList.value.reduce((s, t) => s + Number(t.total_amount || 0), 0),
    );

    const handleExportDetailExcel = () => {
        if (filteredList.value.length === 0) {
            showAlert.toastError?.("មិនមានទិន្នន័យសម្រាប់ទាញយក Excel ទេ!");
            return;
        }

        const rowsHtml = filteredList.value
            .map(
                (t, i) => `
                <tr>
                    <td style="text-align:center;">${i + 1}</td>
                    <td>${t.paid_at}</td>
                    <td>${t.title}</td>
                    <td>${t.group_name}</td>
                    <td>${t.paid_by}</td>
                    <td>${t.from_wallet ? "Wallet" : "សាច់ប្រាក់"}</td>
                    <td style="text-align:right; font-weight:bold;">${t.my_share}</td>
                    <td style="text-align:right;">${t.total_amount}</td>
                </tr>
            `,
            )
            .join("");

        const html = `
            <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
            <head><meta charset="UTF-8" />
                <style>
                    body { font-family: 'Kantumruy Pro', Arial, sans-serif; }
                    table { border-collapse: collapse; width: 100%; }
                    th, td { border: 1px solid #cbd5e1; padding: 8px; font-size: 13px; }
                    th { background-color: #059669; color: #fff; }
                </style>
            </head>
            <body>
                <h2>របាយការណ៍ប្រតិបត្តិការចំណាយលម្អិត - SplitPay</h2>
                <p><strong>រយៈពេល៖</strong> ${periodLabel.value}</p>
                <table>
                    <thead>
                        <tr>
                            <th>ល.រ</th>
                            <th>កាលបរិច្ឆេទ</th>
                            <th>បរិយាយចំណាយ</th>
                            <th>ក្រុម / ប្រភេទ</th>
                            <th>អ្នកបង់ប្រាក់</th>
                            <th>ប្រភពប្រាក់</th>
                            <th>ចំណែករបស់ខ្ញុំ (៛)</th>
                            <th>វិក្កយបត្រសរុប (៛)</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rowsHtml}
                        <tr style="background:#ecfdf5; font-weight:bold;">
                            <td colspan="6" style="text-align:right;">សរុបរួមទាំងអស់៖</td>
                            <td style="text-align:right;">${totalMyShare.value}</td>
                            <td style="text-align:right;">${totalBillAmount.value}</td>
                        </tr>
                    </tbody>
                </table>
            </body>
            </html>
        `;

        const blob = new Blob(["\uFEFF", html], {
            type: "application/vnd.ms-excel;charset=utf-8;",
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `SplitPay_Detailed_Report_${activePeriod.value}_${selectedDate.value}.xls`;
        link.click();
        URL.revokeObjectURL(url);
        showAlert.toastSuccess("បានទាញយកតារាងរបាយការណ៍លម្អិត Excel រួចរាល់!");
    };

    return {
        loading,
        error,
        activePeriod,
        activeScope,
        selectedGroupId,
        selectedDate,
        searchQuery,
        groupsList,
        periodLabel,
        filteredList,
        totalMyShare,
        totalBillAmount,
        fetchDetailReport,
        handleExportDetailExcel,
    };
}
