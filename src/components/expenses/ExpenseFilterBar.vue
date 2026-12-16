<script setup>
import { Search, PlusCircle, X } from "lucide-vue-next";
import BaseCard from "@/components/common/BaseCard.vue";
import BaseButton from "@/components/common/BaseButton.vue";

defineProps({
    search: { type: String, default: "" },
    scope: { type: String, default: "all" }, // "all" | "group" | "personal"
    total: { type: Number, default: 0 },
});

const emit = defineEmits(["update:search", "update:scope", "search", "create"]);

const scopeTabs = [
    { key: "all", label: "ប្រតិបត្តិការទាំងអស់" },
    { key: "group", label: "តាមក្រុម" },
    { key: "personal", label: "ផ្ទាល់ខ្លួន" },
];

const clearSearch = () => {
    emit("update:search", "");
    emit("search");
};
</script>

<template>
    <BaseCard>
        <div
            class="flex flex-col justify-between gap-4 lg:flex-row lg:items-center"
        >
            <!-- Left side: Scope Tabs & Total Count -->
            <div class="flex flex-wrap items-center gap-2">
                <div
                    class="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1"
                >
                    <button
                        v-for="tab in scopeTabs"
                        :key="tab.key"
                        type="button"
                        @click="
                            emit('update:scope', tab.key);
                            emit('search');
                        "
                        :class="[
                            'rounded-md px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer',
                            scope === tab.key
                                ? 'bg-white text-emerald-700 shadow-sm'
                                : 'text-slate-600 hover:text-slate-900',
                        ]"
                    >
                        {{ tab.label }}
                    </button>
                </div>

                <span
                    class="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600"
                >
                    សរុប {{ total }} ប្រតិបត្តិការ
                </span>
            </div>

            <!-- Right side: Search Input & Create New Expense Button -->
            <div class="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <form class="relative sm:w-64" @submit.prevent="emit('search')">
                    <Search
                        class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    />
                    <input
                        :value="search"
                        @input="emit('update:search', $event.target.value)"
                        type="text"
                        placeholder="ស្វែងរកការចំណាយ..."
                        class="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-8 pl-9 text-sm text-slate-900 transition-colors focus:border-emerald-500 focus:bg-white focus:outline-none"
                    />
                    <button
                        v-if="search"
                        type="button"
                        @click="clearSearch"
                        class="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                        <X class="h-3.5 w-3.5" />
                    </button>
                </form>

                <BaseButton
                    variant="primary"
                    :icon="PlusCircle"
                    @click="emit('create')"
                >
                    បន្ថែមចំណាយថ្មី
                </BaseButton>
            </div>
        </div>
    </BaseCard>
</template>
