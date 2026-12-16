<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted } from "vue";
import {
    Calendar as CalendarIcon,
    ChevronLeft,
    ChevronRight,
    X,
} from "lucide-vue-next";

const props = defineProps({
    modelValue: {
        type: String,
        default: "",
    },
    mode: {
        type: String,
        default: "date", // 'date' | 'month'
    },
    placeholder: {
        type: String,
        default: "ជ្រើសរើសកាលបរិច្ឆេទ",
    },
    useKhmerNumerals: {
        type: Boolean,
        default: true,
    },
    align: {
        type: String,
        default: "left", // 'left' | 'right'
    },
});

const emit = defineEmits(["update:modelValue", "change"]);

const isOpen = ref(false);
const triggerRef = ref(null);
const popupRef = ref(null);
const popupStyle = ref({});

const khmerMonths = [
    "មករា",
    "កុម្ភៈ",
    "មីនា",
    "មេសា",
    "ឧសភា",
    "មិថុនា",
    "កក្កដា",
    "សីហា",
    "កញ្ញា",
    "តុលា",
    "វិច្ឆិកា",
    "ធ្នូ",
];

const khmerWeekdaysShort = ["អា", "ច", "អ", "ព", "ព្រ", "សុ", "ស"];
const khmerWeekdaysFull = [
    "អាទិត្យ",
    "ចន្ទ",
    "អង្គារ",
    "ពុធ",
    "ព្រហស្បតិ៍",
    "សុក្រ",
    "សៅរ៍",
];
const khmerDigits = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"];

const toKhmerNum = (val) => {
    if (!props.useKhmerNumerals) return String(val);
    return String(val).replace(/\d/g, (d) => khmerDigits[Number(d)]);
};

const today = new Date();
const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

const parseInitialDate = () => {
    if (props.modelValue) {
        const parts = props.modelValue.split("-");
        const y = parseInt(parts[0], 10);
        const m = parseInt(parts[1], 10) - 1;
        if (!isNaN(y) && !isNaN(m)) {
            return { year: y, month: m };
        }
    }
    return { year: today.getFullYear(), month: today.getMonth() };
};

const init = parseInitialDate();
const viewYear = ref(init.year);
const viewMonth = ref(init.month);

// គណនាទីតាំង Popup ធៀបនឹងអេក្រង់ (Fixed Position) កុំឱ្យជាប់ក្នុង BaseCard
const updatePosition = () => {
    if (!triggerRef.value) return;
    const rect = triggerRef.value.getBoundingClientRect();
    const popupWidth = 320; // w-80 = 320px
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < 360 && rect.top > 360;

    let leftPos = props.align === "right" ? rect.right - popupWidth : rect.left;
    // ការពារកុំឱ្យលៀនចេញក្រៅអេក្រង់ទូរស័ព្ទ
    leftPos = Math.max(
        12,
        Math.min(leftPos, window.innerWidth - popupWidth - 12),
    );

    popupStyle.value = {
        position: "fixed",
        left: `${leftPos}px`,
        top: openUpward ? "auto" : `${rect.bottom + 8}px`,
        bottom: openUpward ? `${window.innerHeight - rect.top + 8}px` : "auto",
        width: `${popupWidth}px`,
    };
};

const toggleCalendar = async () => {
    if (!isOpen.value) {
        const parsed = parseInitialDate();
        viewYear.value = parsed.year;
        viewMonth.value = parsed.month;
        isOpen.value = true;
        await nextTick();
        updatePosition();
    } else {
        isOpen.value = false;
    }
};

const prevStep = () => {
    if (props.mode === "month") {
        viewYear.value -= 1;
        return;
    }
    if (viewMonth.value === 0) {
        viewMonth.value = 11;
        viewYear.value -= 1;
    } else {
        viewMonth.value -= 1;
    }
};

const nextStep = () => {
    if (props.mode === "month") {
        viewYear.value += 1;
        return;
    }
    if (viewMonth.value === 11) {
        viewMonth.value = 0;
        viewYear.value += 1;
    } else {
        viewMonth.value += 1;
    }
};

const calendarDays = computed(() => {
    const firstDayOfMonth = new Date(
        viewYear.value,
        viewMonth.value,
        1,
    ).getDay();
    const daysInMonth = new Date(
        viewYear.value,
        viewMonth.value + 1,
        0,
    ).getDate();
    const daysInPrevMonth = new Date(
        viewYear.value,
        viewMonth.value,
        0,
    ).getDate();

    const cells = [];

    for (let i = firstDayOfMonth - 1; i >= 0; i--) {
        const dayNum = daysInPrevMonth - i;
        const prevM = viewMonth.value === 0 ? 12 : viewMonth.value;
        const prevY =
            viewMonth.value === 0 ? viewYear.value - 1 : viewYear.value;
        const dateStr = `${prevY}-${String(prevM).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
        cells.push({ day: dayNum, dateStr, isCurrentMonth: false });
    }

    for (let d = 1; d <= daysInMonth; d++) {
        const dateStr = `${viewYear.value}-${String(viewMonth.value + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        cells.push({ day: d, dateStr, isCurrentMonth: true });
    }

    const remaining = 42 - cells.length;
    for (let n = 1; n <= remaining; n++) {
        const nextM = viewMonth.value === 11 ? 1 : viewMonth.value + 2;
        const nextY =
            viewMonth.value === 11 ? viewYear.value + 1 : viewYear.value;
        const dateStr = `${nextY}-${String(nextM).padStart(2, "0")}-${String(n).padStart(2, "0")}`;
        cells.push({ day: n, dateStr, isCurrentMonth: false });
    }

    return cells;
});

const selectDate = (dateStr) => {
    emit("update:modelValue", dateStr);
    emit("change", dateStr);
    isOpen.value = false;
};

const selectMonth = (monthIndex) => {
    const val = `${viewYear.value}-${String(monthIndex + 1).padStart(2, "0")}`;
    emit("update:modelValue", val);
    emit("change", val);
    isOpen.value = false;
};

const selectToday = () => {
    viewYear.value = today.getFullYear();
    viewMonth.value = today.getMonth();
    if (props.mode === "month") {
        selectMonth(today.getMonth());
    } else {
        selectDate(todayStr);
    }
};

const formattedDisplay = computed(() => {
    if (!props.modelValue) return "";
    const parts = props.modelValue.split("-");
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;

    if (isNaN(y) || isNaN(m) || !khmerMonths[m]) return props.modelValue;

    if (props.mode === "month") {
        return `ខែ${khmerMonths[m]} ឆ្នាំ ${toKhmerNum(y)}`;
    }

    const d = parseInt(parts[2], 10);
    if (isNaN(d)) return props.modelValue;

    const dateObj = new Date(y, m, d);
    const weekdayName = khmerWeekdaysFull[dateObj.getDay()];
    return `ថ្ងៃ${weekdayName} ទី${toKhmerNum(d)} ខែ${khmerMonths[m]} ${toKhmerNum(y)}`;
});

const handleClickOutside = (e) => {
    if (
        triggerRef.value &&
        !triggerRef.value.contains(e.target) &&
        popupRef.value &&
        !popupRef.value.contains(e.target)
    ) {
        isOpen.value = false;
    }
};

const handleViewportChange = () => {
    if (isOpen.value) updatePosition();
};

onMounted(() => {
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("resize", handleViewportChange);
    window.addEventListener("scroll", handleViewportChange, true);
});

onUnmounted(() => {
    document.removeEventListener("mousedown", handleClickOutside);
    window.removeEventListener("resize", handleViewportChange);
    window.removeEventListener("scroll", handleViewportChange, true);
});
</script>

<template>
    <div ref="triggerRef" class="relative inline-block w-full sm:w-auto">
        <!-- Input Trigger Button -->
        <button
            type="button"
            @click="toggleCalendar"
            class="flex w-full min-w-57.5 items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-left text-xs font-medium text-slate-800 transition-all hover:border-emerald-400 hover:bg-white focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/15 focus:outline-none cursor-pointer sm:text-sm"
        >
            <div class="flex min-w-0 items-center gap-3">
                <CalendarIcon class="h-4 w-4 shrink-0 text-emerald-600" />
                <span
                    v-if="formattedDisplay"
                    class="truncate font-semibold text-slate-800"
                >
                    {{ formattedDisplay }}
                </span>
                <span v-else class="truncate text-slate-400">{{
                    placeholder
                }}</span>
            </div>

            <X
                v-if="modelValue"
                @click.stop="emit('update:modelValue', '')"
                class="h-3.5 w-3.5 shrink-0 rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-600"
            />
        </button>

        <!-- Teleport ចេញទៅ <body> ដើម្បីកុំឱ្យជាប់ overflow-hidden របស់ BaseCard -->
        <Teleport to="body">
            <Transition
                enter-active-class="transition duration-150 ease-out"
                enter-from-class="opacity-0 scale-95"
                enter-to-class="opacity-100 scale-100"
                leave-active-class="transition duration-100 ease-in"
                leave-from-class="opacity-100 scale-100"
                leave-to-class="opacity-0 scale-95"
            >
                <div
                    v-if="isOpen"
                    ref="popupRef"
                    :style="popupStyle"
                    class="z-9999 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xl shadow-slate-900/15"
                >
                    <!-- Header: ប្តូរខែ / ឆ្នាំ -->
                    <div class="mb-3 flex items-center justify-between">
                        <button
                            type="button"
                            @click="prevStep"
                            class="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200/80 text-slate-600 transition-colors hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer"
                        >
                            <ChevronLeft class="h-4 w-4" />
                        </button>

                        <div class="text-center">
                            <span class="text-sm text-slate-900">
                                <template v-if="mode === 'date'">
                                    ខែ{{ khmerMonths[viewMonth] }} ឆ្នាំ
                                    {{ toKhmerNum(viewYear) }}
                                </template>
                                <template v-else>
                                    ឆ្នាំ {{ toKhmerNum(viewYear) }}
                                </template>
                            </span>
                        </div>

                        <button
                            type="button"
                            @click="nextStep"
                            class="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200/80 text-slate-600 transition-colors hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer"
                        >
                            <ChevronRight class="h-4 w-4" />
                        </button>
                    </div>

                    <!-- MODE 1: ជ្រើសរើសថ្ងៃ (Date Grid) -->
                    <div v-if="mode === 'date'">
                        <div class="mb-1.5 grid grid-cols-7 text-center">
                            <span
                                v-for="(dayName, idx) in khmerWeekdaysShort"
                                :key="dayName"
                                :class="[
                                    'py-1 text-xs font-bold',
                                    idx === 0 || idx === 6
                                        ? 'text-rose-500'
                                        : 'text-slate-500',
                                ]"
                            >
                                {{ dayName }}
                            </span>
                        </div>

                        <div class="grid grid-cols-7 gap-1">
                            <button
                                v-for="cell in calendarDays"
                                :key="cell.dateStr"
                                type="button"
                                @click="selectDate(cell.dateStr)"
                                :class="[
                                    'relative flex h-9 w-full items-center justify-center rounded-xl text-xs font-semibold transition-all cursor-pointer',
                                    cell.dateStr === modelValue
                                        ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/30'
                                        : cell.dateStr === todayStr
                                          ? 'border border-emerald-500 bg-emerald-50/70 text-emerald-700'
                                          : cell.isCurrentMonth
                                            ? 'text-slate-800 hover:bg-slate-100'
                                            : 'text-slate-300 hover:bg-slate-50',
                                ]"
                            >
                                {{ toKhmerNum(cell.day) }}
                                <span
                                    v-if="
                                        cell.dateStr === todayStr &&
                                        cell.dateStr !== modelValue
                                    "
                                    class="absolute bottom-1 h-1 w-1 rounded-full bg-emerald-600"
                                />
                            </button>
                        </div>
                    </div>

                    <!-- MODE 2: ជ្រើសរើសខែ (12 Months Grid) -->
                    <div v-else class="grid grid-cols-3 gap-2 py-1">
                        <button
                            v-for="(mName, idx) in khmerMonths"
                            :key="mName"
                            type="button"
                            @click="selectMonth(idx)"
                            :class="[
                                'rounded-xl py-2.5 text-xs transition-all cursor-pointer',
                                modelValue ===
                                `${viewYear}-${String(idx + 1).padStart(2, '0')}`
                                    ? 'bg-emerald-600 text-white shadow-sm'
                                    : today.getFullYear() === viewYear &&
                                        today.getMonth() === idx
                                      ? 'border border-emerald-400 bg-emerald-50/60 text-emerald-700'
                                      : 'text-slate-700 hover:bg-slate-100',
                            ]"
                        >
                            {{ mName }}
                        </button>
                    </div>

                    <!-- Footer -->
                    <div
                        class="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5"
                    >
                        <button
                            type="button"
                            @click="selectToday"
                            class="rounded-lg bg-emerald-50 px-3 py-1 text-xs text-emerald-700 transition-colors hover:bg-emerald-100 cursor-pointer"
                        >
                            {{ mode === "month" ? "ខែនេះ" : "ថ្ងៃនេះ" }}
                        </button>

                        <button
                            type="button"
                            @click="isOpen = false"
                            class="rounded-lg px-2.5 py-1 text-xs text-slate-500 hover:bg-slate-100 cursor-pointer"
                        >
                            បិទ
                        </button>
                    </div>
                </div>
            </Transition>
        </Teleport>
    </div>
</template>
