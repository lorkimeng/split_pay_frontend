<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import { Search, X, Check, ChevronDown } from "lucide-vue-next";

const props = defineProps({
    options: {
        type: Array,
        default: () => [],
    },
    modelValue: {
        type: [Array, String, Number],
        default: () => [],
    },
    multiple: {
        type: Boolean,
        default: false,
    },
    valueKey: {
        type: String,
        default: "id",
    },
    labelKey: {
        type: String,
        default: "name",
    },
    subLabelKey: {
        type: String,
        default: "",
    },
    placeholder: {
        type: String,
        default: "ស្វែងរក និងជ្រើសរើស...",
    },
    lockedValues: {
        type: Array,
        default: () => [],
    },
    loading: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(["update:modelValue"]);

const isOpen = ref(false);
const searchQuery = ref("");
const wrapperRef = ref(null);

const handleClickOutside = (e) => {
    if (wrapperRef.value && !wrapperRef.value.contains(e.target)) {
        isOpen.value = false;
    }
};

onMounted(() => document.addEventListener("click", handleClickOutside));
onBeforeUnmount(() =>
    document.removeEventListener("click", handleClickOutside),
);

const getOptionValue = (item) => {
    if (!item || typeof item !== "object") return String(item ?? "");
    const raw = item[props.valueKey] || item.id || item._id || "";
    return typeof raw === "object" && raw?.$oid
        ? String(raw.$oid)
        : String(raw);
};

const getOptionLabel = (item) => {
    return (
        item?.[props.labelKey] ||
        item?.full_name ||
        item?.username ||
        item?.title ||
        ""
    );
};

const getOptionSubLabel = (item) => {
    if (!props.subLabelKey) return "";
    return item?.[props.subLabelKey] || "";
};

const filteredOptions = computed(() => {
    const q = searchQuery.value.trim().toLowerCase();
    if (!q) return props.options;
    return props.options.filter((item) => {
        const label = String(getOptionLabel(item)).toLowerCase();
        const sub = String(getOptionSubLabel(item)).toLowerCase();
        return label.includes(q) || sub.includes(q);
    });
});

const isSelected = (val) => {
    if (props.multiple) {
        return (
            Array.isArray(props.modelValue) &&
            props.modelValue.map(String).includes(String(val))
        );
    }
    return String(props.modelValue) === String(val);
};

const isLocked = (val) => {
    return props.lockedValues.map(String).includes(String(val));
};

const selectItem = (item) => {
    const val = getOptionValue(item);

    if (!props.multiple) {
        emit("update:modelValue", val);
        searchQuery.value = "";
        isOpen.value = false;
        return;
    }

    if (isLocked(val)) return;

    const current = Array.isArray(props.modelValue)
        ? [...props.modelValue.map(String)]
        : [];
    if (current.includes(val)) {
        emit(
            "update:modelValue",
            current.filter((id) => id !== val),
        );
    } else {
        emit("update:modelValue", [...current, val]);
    }
    searchQuery.value = "";
};

const removeTag = (val) => {
    if (isLocked(val)) return;
    const current = Array.isArray(props.modelValue)
        ? props.modelValue.map(String)
        : [];
    emit(
        "update:modelValue",
        current.filter((id) => id !== String(val)),
    );
};

const selectedItems = computed(() => {
    if (!props.multiple || !Array.isArray(props.modelValue)) return [];
    return props.modelValue.map((id) => {
        const found = props.options.find(
            (opt) => getOptionValue(opt) === String(id),
        );
        return found || { [props.valueKey]: id, [props.labelKey]: id };
    });
});

const singleSelectedLabel = computed(() => {
    if (props.multiple || !props.modelValue) return "";
    const found = props.options.find(
        (opt) => getOptionValue(opt) === String(props.modelValue),
    );
    return found ? getOptionLabel(found) : "";
});
</script>

<template>
    <div ref="wrapperRef" class="relative w-full">
        <!-- Input / Tags Container -->
        <div
            @click="isOpen = true"
            class="flex min-h-11 w-full cursor-text flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-1.5 transition-colors focus-within:border-emerald-500 focus-within:bg-white"
        >
            <!-- Multi-Select Tags -->
            <template v-if="multiple && selectedItems.length > 0">
                <span
                    v-for="item in selectedItems"
                    :key="getOptionValue(item)"
                    class="inline-flex items-center gap-1 rounded-lg bg-emerald-100/90 px-2.5 py-1 text-xs font-semibold text-emerald-800"
                >
                    <span>{{ getOptionLabel(item) }}</span>
                    <button
                        v-if="!isLocked(getOptionValue(item))"
                        type="button"
                        @click.stop="removeTag(getOptionValue(item))"
                        class="cursor-pointer rounded-full p-0.5 text-emerald-700 hover:bg-emerald-200/80"
                    >
                        <X class="h-3 w-3" />
                    </button>
                </span>
            </template>

            <!-- Single Select Display -->
            <span
                v-if="!multiple && singleSelectedLabel && !isOpen"
                class="text-sm font-medium text-slate-900"
            >
                {{ singleSelectedLabel }}
            </span>

            <!-- Search Input -->
            <input
                v-model="searchQuery"
                type="text"
                :placeholder="
                    (multiple && selectedItems.length > 0) ||
                    (!multiple && singleSelectedLabel && !isOpen)
                        ? ''
                        : placeholder
                "
                @focus="isOpen = true"
                class="min-w-30 flex-1 bg-transparent py-1 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />

            <ChevronDown
                @click.stop="isOpen = !isOpen"
                :class="[
                    'h-4 w-4 shrink-0 cursor-pointer text-slate-400 transition-transform',
                    isOpen && 'rotate-180',
                ]"
            />
        </div>

        <!-- Dropdown Options List -->
        <div
            v-if="isOpen"
            class="absolute z-50 mt-1.5 max-h-56 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
        >
            <div v-if="loading" class="py-5 text-center text-xs text-slate-500">
                កំពុងទាញយកទិន្នន័យ...
            </div>

            <div
                v-else-if="filteredOptions.length === 0"
                class="py-5 text-center text-xs text-slate-400"
            >
                រកមិនឃើញទិន្នន័យដែលត្រូវគ្នាទេ
            </div>

            <button
                v-for="item in filteredOptions"
                :key="getOptionValue(item)"
                type="button"
                @click="selectItem(item)"
                :class="[
                    'flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left transition-colors',
                    isSelected(getOptionValue(item))
                        ? 'bg-emerald-50 text-emerald-900'
                        : 'text-slate-700 hover:bg-slate-50',
                ]"
            >
                <div class="min-w-0">
                    <p class="truncate text-xs font-bold text-slate-900">
                        {{ getOptionLabel(item) }}
                    </p>
                    <p
                        v-if="getOptionSubLabel(item)"
                        class="truncate text-[11px] text-slate-400"
                    >
                        {{ getOptionSubLabel(item) }}
                    </p>
                </div>

                <span
                    v-if="isSelected(getOptionValue(item))"
                    class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white"
                >
                    <Check class="h-3.5 w-3.5" />
                </span>
            </button>
        </div>
    </div>
</template>
