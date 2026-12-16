<script setup>
import { computed } from "vue";
import BaseCard from "@/components/common/BaseCard.vue";
import BaseSelect from "@/components/common/BaseSelect.vue";
import KhmerCalendar from "@/components/common/KhmerCalendar.vue";

const props = defineProps({
    activePeriod: { type: String, required: true },
    activeScope: { type: String, required: true },
    selectedGroupId: { type: String, default: "all" },
    selectedDate: { type: String, required: true },
    groupsList: { type: Array, default: () => [] },
});

const emit = defineEmits([
    "update:activePeriod",
    "update:activeScope",
    "update:selectedGroupId",
    "update:selectedDate",
]);

const scopeTabs = [
    { key: "all", label: "ទាំងអស់", activeClass: "bg-slate-900 text-white" },
    { key: "group", label: "តាមក្រុម", activeClass: "bg-sky-600 text-white" },
    {
        key: "personal",
        label: "ផ្ទាល់ខ្លួន",
        activeClass: "bg-emerald-600 text-white",
    },
];

const periodTabs = [
    { key: "daily", label: "ប្រចាំថ្ងៃ" },
    { key: "weekly", label: "ប្រចាំសប្តាហ៍" },
    { key: "monthly", label: "ប្រចាំខែ" },
];

const groupOptions = computed(() => [
    { id: "all", name: "គ្រប់ក្រុមទាំងអស់" },
    ...props.groupsList.map((g) => ({
        id: g.id,
        name: g.name,
    })),
]);
</script>

<template>
    <BaseCard class="relative z-30 overflow-visible! print:hidden">
        <div
            class="flex flex-wrap items-center justify-between gap-2.5 lg:flex-nowrap"
        >
            <!-- Left side: Scope & Group Select -->
            <div class="flex items-center gap-2 shrink-0">
                <div
                    class="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 shrink-0"
                >
                    <button
                        v-for="tab in scopeTabs"
                        :key="tab.key"
                        type="button"
                        @click="emit('update:activeScope', tab.key)"
                        :class="[
                            'rounded-md px-3 py-2 text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors',
                            activeScope === tab.key
                                ? tab.activeClass
                                : 'text-slate-600 hover:bg-slate-100',
                        ]"
                    >
                        {{ tab.label }}
                    </button>
                </div>

                <div v-if="activeScope === 'group'" class="w-100">
                    <BaseSelect
                        :model-value="selectedGroupId"
                        :options="groupOptions"
                        size="sm"
                        @update:model-value="
                            emit('update:selectedGroupId', $event)
                        "
                    />
                </div>
            </div>

            <!-- Right side: Period & KhmerCalendar -->
            <div class="flex items-center gap-2 shrink-0">
                <div
                    class="flex items-center gap-1 rounded-lg bg-slate-100 p-1 shrink-0"
                >
                    <button
                        v-for="tab in periodTabs"
                        :key="tab.key"
                        type="button"
                        @click="emit('update:activePeriod', tab.key)"
                        :class="[
                            'rounded-md px-3 py-2 text-sm font-semibold whitespace-nowrap cursor-pointer transition-all',
                            activePeriod === tab.key
                                ? 'bg-white text-emerald-700 shadow-2xs'
                                : 'text-slate-600 hover:text-slate-900',
                        ]"
                    >
                        {{ tab.label }}
                    </button>
                </div>

                <KhmerCalendar
                    :model-value="selectedDate"
                    :mode="activePeriod === 'monthly' ? 'month' : 'date'"
                    align="right"
                    @update:model-value="emit('update:selectedDate', $event)"
                />
            </div>
        </div>
    </BaseCard>
</template>
