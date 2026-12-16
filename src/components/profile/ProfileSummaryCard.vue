<script setup>
import { Calendar, Users, Receipt, ShieldCheck } from "lucide-vue-next";
import { formatShortDate } from "@/utils/formatters";
import BaseCard from "@/components/common/BaseCard.vue";

defineProps({
    userProfile: { type: Object, required: true },
});
</script>

<template>
    <BaseCard>
        <div class="flex flex-col items-center text-center">
            <!-- Initial letter of Username -->
            <div
                class="flex h-24 w-24 items-center justify-center rounded-full border-4 border-emerald-50 bg-emerald-100 text-3xl font-bold text-emerald-700 shadow-sm"
            >
                {{ userProfile.username?.charAt(0)?.toUpperCase() || "U" }}
            </div>

            <!-- Username, Email & Contact -->
            <h2 class="mt-4 text-lg font-bold text-slate-900">
                @{{ userProfile.username }}
            </h2>
            <p class="mt-1 text-xs text-slate-500">
                {{ userProfile.email }}
            </p>
            <p v-if="userProfile.phone" class="mt-0.5 text-xs text-slate-500">
                {{ userProfile.phone }}
            </p>

            <span
                class="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700"
            >
                <ShieldCheck class="h-3.5 w-3.5" /> គណនីសកម្ម (Active)
            </span>

            <!-- Summary stats -->
            <div
                class="mt-6 grid w-full grid-cols-2 gap-3 border-t border-slate-100 pt-5"
            >
                <div class="rounded-xl bg-slate-50 p-3">
                    <div
                        class="flex items-center justify-center gap-1.5 text-slate-500"
                    >
                        <Users class="h-4 w-4 text-indigo-500" />
                        <span class="text-xs font-medium">ក្រុមចូលរួម</span>
                    </div>
                    <p
                        class="mt-1 text-lg font-bold text-slate-900 tabular-nums"
                    >
                        {{ userProfile.groups_count }}
                    </p>
                </div>

                <div class="rounded-xl bg-slate-50 p-3">
                    <div
                        class="flex items-center justify-center gap-1.5 text-slate-500"
                    >
                        <Receipt class="h-4 w-4 text-amber-500" />
                        <span class="text-xs font-medium">ប្រតិបត្តិការ</span>
                    </div>
                    <p
                        class="mt-1 text-lg font-bold text-slate-900 tabular-nums"
                    >
                        {{ userProfile.expenses_count }}
                    </p>
                </div>
            </div>

            <div
                v-if="userProfile.joined_at"
                class="mt-4 flex items-center gap-1.5 text-xs text-slate-400"
            >
                <Calendar class="h-3.5 w-3.5" />
                <span>
                    ចូលរួមប្រើប្រាស់ថ្ងៃទី
                    {{ formatShortDate(userProfile.joined_at) }}
                </span>
            </div>
        </div>
    </BaseCard>
</template>
