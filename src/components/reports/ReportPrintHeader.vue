<script setup>
import { formatShortDate } from "@/utils/formatters";

defineProps({
    labelText: { type: String, default: "" },
    username: { type: String, default: "អ្នកប្រើប្រាស់" },
});
</script>

<template>
    <div class="hidden border-b-2 border-slate-800 pb-4 print:block">
        <div class="flex items-center justify-between">
            <div>
                <h1 class="text-xl font-bold text-slate-900">
                    របាយការណ៍ចំណាយសង្ខេប - SplitPay
                </h1>
                <p class="mt-0.5 text-xs text-slate-600">
                    រយៈពេល៖ {{ labelText }}
                </p>
            </div>
            <div class="text-right text-xs text-slate-500">
                <p>
                    គណនី៖ <strong>{{ username }}</strong>
                </p>
                <p>
                    ថ្ងៃបោះពុម្ព៖
                    {{ formatShortDate(new Date().toISOString()) }}
                </p>
            </div>
        </div>
    </div>
</template>
