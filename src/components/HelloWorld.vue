<script setup>
import { Wallet, ArrowUpRight, ArrowDownLeft, Users } from "lucide-vue-next";
</script>

<template>
    <div class="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
        <div class="mx-auto max-w-4xl space-y-6">
            <!-- Header -->
            <div
                class="flex items-center justify-between rounded-2xl bg-white p-5 shadow-sm border border-slate-100"
            >
                <div class="flex items-center gap-3">
                    <div
                        class="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm"
                    >
                        <Wallet class="h-6 w-6" />
                    </div>
                    <div>
                        <h1 class="text-lg font-bold text-slate-900">
                            SplitPay កម្ពុជា
                        </h1>
                        <p class="text-xs text-slate-500">
                            ប្រព័ន្ធគ្រប់គ្រងចំណាយ និងទូទាត់ប្រាក់រួមគ្នា
                        </p>
                    </div>
                </div>
                <span
                    class="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700"
                >
                    រួចរាល់សម្រាប់ប្រើប្រាស់
                </span>
            </div>

            <!-- Responsive Cards Grid (1 column on Mobile, 3 columns on Desktop) -->
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div
                    class="rounded-2xl bg-white p-5 shadow-sm border border-slate-100"
                >
                    <div
                        class="flex items-center justify-between text-slate-500"
                    >
                        <span class="text-sm font-medium">ក្រុមសរុប</span>
                        <Users class="h-5 w-5 text-indigo-500" />
                    </div>
                    <p
                        class="mt-2 text-2xl font-bold text-slate-900 tabular-nums"
                    >
                        3 ក្រុម
                    </p>
                </div>

                <div
                    class="rounded-2xl bg-white p-5 shadow-sm border border-slate-100"
                >
                    <div
                        class="flex items-center justify-between text-slate-500"
                    >
                        <span class="text-sm font-medium">គេជំពាក់ខ្ញុំ</span>
                        <ArrowDownLeft class="h-5 w-5 text-emerald-500" />
                    </div>
                    <p
                        class="mt-2 text-2xl font-bold text-emerald-600 tabular-nums"
                    >
                        30,000 ៛
                    </p>
                </div>

                <div
                    class="rounded-2xl bg-white p-5 shadow-sm border border-slate-100"
                >
                    <div
                        class="flex items-center justify-between text-slate-500"
                    >
                        <span class="text-sm font-medium">ខ្ញុំជំពាក់គេ</span>
                        <ArrowUpRight class="h-5 w-5 text-rose-500" />
                    </div>
                    <p
                        class="mt-2 text-2xl font-bold text-rose-600 tabular-nums"
                    >
                        15,000 ៛
                    </p>
                </div>
            </div>
        </div>
    </div>
</template>
