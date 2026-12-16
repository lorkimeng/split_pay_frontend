import { ref } from "vue";
import dashboardService from "@/services/dashboardService";

export function useDashboard() {
    const loading = ref(true);
    const error = ref(null);

    const currentMonthLabel = ref("ខែបច្ចុប្បន្ន");

    const stats = ref({
        total_groups: 0,
        created_groups: 0,
        joined_groups: 0,
        total_consumed: 0,
        total_owed_to_me: 0,
        total_i_owe: 0,
    });

    const recentExpenses = ref([]);
    const topGroups = ref([]);

    const fetchDashboard = async () => {
        loading.value = true;
        error.value = null;

        try {
            const response = await dashboardService.getOverview();
            const payload = response.data?.data || {};

            currentMonthLabel.value =
                payload.current_month_label || "ខែបច្ចុប្បន្ន";

            if (payload.stats) {
                stats.value = {
                    total_groups: Number(payload.stats.total_groups || 0),
                    created_groups: Number(payload.stats.created_groups || 0),
                    joined_groups: Number(payload.stats.joined_groups || 0),
                    total_consumed: Number(payload.stats.total_consumed || 0),
                    total_owed_to_me: Number(
                        payload.stats.total_owed_to_me || 0,
                    ),
                    total_i_owe: Number(payload.stats.total_i_owe || 0),
                };
            }

            recentExpenses.value = Array.isArray(payload.recent_expenses)
                ? payload.recent_expenses
                : [];

            topGroups.value = Array.isArray(payload.top_groups)
                ? payload.top_groups
                : [];
        } catch (err) {
            error.value =
                err.response?.data?.message ||
                "មានបញ្ហាក្នុងការទាញយកទិន្នន័យ Dashboard!";
        } finally {
            loading.value = false;
        }
    };

    return {
        loading,
        error,
        currentMonthLabel,
        stats,
        recentExpenses,
        topGroups,
        fetchDashboard,
    };
}
