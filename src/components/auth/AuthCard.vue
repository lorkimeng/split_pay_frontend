<script setup>
import { Wallet } from "lucide-vue-next";

defineProps({
    title: {
        type: String,
        required: true,
    },
    subtitle: {
        type: String,
        default: "",
    },
});
</script>

<template>
    <div
        class="flex min-h-screen items-center justify-center bg-linear-to-br from-slate-50 via-emerald-50/40 to-slate-100 p-4"
    >
        <div
            class="w-full max-w-md space-y-6 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-200/40 sm:p-8"
        >
            <!-- Brand Header -->
            <div class="text-center">
                <div
                    class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/25"
                >
                    <Wallet class="h-7 w-7" />
                </div>
                <h1 class="mt-4 text-2xl font-bold text-slate-900">
                    {{ title }}
                </h1>
                <p v-if="subtitle" class="mt-1 text-sm text-slate-500">
                    {{ subtitle }}
                </p>
            </div>

            <!-- Main Form Content -->
            <slot />

            <!-- Bottom Link -->
            <div
                v-if="$slots.footer"
                class="border-t border-slate-100 pt-4 text-center"
            >
                <slot name="footer" />
            </div>
        </div>
    </div>
</template>
