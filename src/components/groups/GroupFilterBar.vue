<script setup>
import { Search, PlusCircle, X } from "lucide-vue-next";
import BaseCard from "@/components/common/BaseCard.vue";
import BaseButton from "@/components/common/BaseButton.vue";

defineProps({
    search: { type: String, default: "" },
    role: { type: String, default: "all" },
    total: { type: Number, default: 0 },
});

const emit = defineEmits(["update:search", "update:role", "search", "create"]);

const roleTabs = [
    { key: "all", label: "ទាំងអស់" },
    { key: "created", label: "ក្រុមខ្ញុំបង្កើត" },
    { key: "joined", label: "ក្រុមខ្ញុំចូលរួម" },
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
            <!-- Left side: Filter Tabs & Total Count -->
            <div class="flex flex-wrap items-center gap-2">
                <div
                    class="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1"
                >
                    <button
                        v-for="tab in roleTabs"
                        :key="tab.key"
                        type="button"
                        @click="
                            emit('update:role', tab.key);
                            emit('search');
                        "
                        :class="[
                            'rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer',
                            role === tab.key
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
                    សរុប {{ total }} ក្រុម
                </span>
            </div>

            <!-- Right side: Search Input & Create New Group Button -->
            <div class="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <form class="relative sm:w-64" @submit.prevent="emit('search')">
                    <Search
                        class="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    />
                    <input
                        :value="search"
                        @input="emit('update:search', $event.target.value)"
                        type="text"
                        placeholder="ស្វែងរកឈ្មោះក្រុម..."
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
                    បង្កើតក្រុមថ្មី
                </BaseButton>
            </div>
        </div>
    </BaseCard>
</template>
