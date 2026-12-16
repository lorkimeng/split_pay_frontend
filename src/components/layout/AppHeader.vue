<script setup>
import { Menu } from "lucide-vue-next";
import { computed } from "vue";

const props = defineProps({
    title: {
        type: String,
        default: "ផ្ទាំងគ្រប់គ្រង",
    },
    username: {
        type: String,
        default: "អ្នកប្រើប្រាស់",
    },
});
const userInitial = computed(() => {
    const clean = (props.username || "").trim();
    return clean ? clean.charAt(0).toUpperCase() : "U";
});

const emit = defineEmits(["toggleSidebar", "quickAdd"]);
</script>

<template>
    <header
        class="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8"
    >
        <!-- Left: Mobile Menu Button & Page Title -->
        <div class="flex items-center gap-3">
            <button
                type="button"
                class="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
                @click="emit('toggleSidebar')"
                aria-label="បើកម៉ឺនុយ"
            >
                <Menu class="h-5 w-5" />
            </button>

            <h1 class="text-base font-bold text-slate-900 sm:text-lg">
                {{ title }}
            </h1>
        </div>

        <!-- Right: Quick Action & User Badge -->
        <div class="flex items-center gap-3">
            <!-- User Profile Pill -->
            <router-link
                to="/profile"
                class="group flex items-center gap-2.5 rounded-xl border border-transparent px-2.5 py-1.5 transition-all hover:border-slate-200 hover:bg-slate-50"
                title="មើល និងកែប្រែព័ត៌មានគណនី"
            >
                <div
                    class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700 ring-2 ring-white transition-transform group-hover:scale-105"
                >
                    {{ userInitial }}
                </div>
                <div class="hidden text-right sm:block">
                    <p
                        class="text-xs font-bold text-slate-800 group-hover:text-emerald-700"
                    >
                        {{ username.trim().toUpperCase() }}
                    </p>
                </div>
            </router-link>
        </div>
    </header>
</template>
