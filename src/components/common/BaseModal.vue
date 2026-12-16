<script setup>
import { onMounted, onUnmounted, watch } from "vue";
import { X } from "lucide-vue-next";

const props = defineProps({
    show: {
        type: Boolean,
        default: false,
    },
    title: {
        type: String,
        default: "",
    },
    subtitle: {
        type: String,
        default: "",
    },
    maxWidth: {
        type: String,
        default: "max-w-lg", // 'max-w-md' | 'max-w-lg' | 'max-w-2xl'
    },
    closeOnBackdrop: {
        type: Boolean,
        default: true,
    },
});

const emit = defineEmits(["close"]);

const handleClose = () => {
    emit("close");
};

// បិទ Modal នៅពេលចុចគ្រាប់ចុច ESC
const handleKeydown = (e) => {
    if (e.key === "Escape" && props.show) {
        handleClose();
    }
};

// ចាក់សោ Scroll របស់ទំព័រខាងក្រោយនៅពេល Modal បើក
watch(
    () => props.show,
    (isOpen) => {
        document.body.style.overflow = isOpen ? "hidden" : "";
    },
);

onMounted(() => window.addEventListener("keydown", handleKeydown));
onUnmounted(() => {
    window.removeEventListener("keydown", handleKeydown);
    document.body.style.overflow = "";
});
</script>

<template>
    <Teleport to="body">
        <Transition
            enter-active-class="transition duration-200 ease-out"
            enter-from-class="opacity-0"
            enter-to-class="opacity-100"
            leave-active-class="transition duration-150 ease-in"
            leave-from-class="opacity-100"
            leave-to-class="opacity-0"
        >
            <div
                v-if="show"
                class="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
                @click.self="closeOnBackdrop && handleClose()"
            >
                <div
                    :class="[
                        'flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-3xl border border-slate-200/80 bg-white shadow-2xl sm:rounded-2xl',
                        maxWidth,
                    ]"
                >
                    <!-- Modal Header -->
                    <div
                        class="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4"
                    >
                        <slot name="header">
                            <div class="min-w-0">
                                <h3
                                    class="truncate text-base font-bold text-slate-900"
                                >
                                    {{ title }}
                                </h3>
                                <p
                                    v-if="subtitle"
                                    class="mt-0.5 text-xs text-slate-500"
                                >
                                    {{ subtitle }}
                                </p>
                            </div>
                        </slot>

                        <button
                            type="button"
                            @click="handleClose"
                            class="shrink-0 rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                            aria-label="បិទផ្ទាំងនេះ"
                        >
                            <X class="h-5 w-5" />
                        </button>
                    </div>

                    <!-- Modal Body (Scrollable) -->
                    <div class="flex-1 overflow-y-auto p-5">
                        <slot />
                    </div>

                    <!-- Optional Modal Footer -->
                    <div
                        v-if="$slots.footer"
                        class="flex items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50/60 px-5 py-3.5"
                    >
                        <slot name="footer" />
                    </div>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>
