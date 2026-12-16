<script setup>
import { ref, computed, watch } from "vue";
import { useRoute } from "vue-router";
import {
    Wallet,
    LayoutDashboard,
    Users,
    ArrowLeftRight,
    BarChart3,
    ChevronDown,
    Layers,
    FileSpreadsheet,
    LogOut,
    X,
} from "lucide-vue-next";

defineProps({
    isOpen: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(["close", "logout"]);
const route = useRoute();

const navItems = [
    { name: "ផ្ទាំងគ្រប់គ្រង", path: "/", icon: LayoutDashboard },
    { name: "ការគ្រប់គ្រងក្រុម", path: "/groups", icon: Users },
    { name: "ការគ្រប់គ្រងចំណាយ", path: "/expenses", icon: Wallet },
    { name: "ការទូទាត់", path: "/settlements", icon: ArrowLeftRight },
];

const reportSubItems = [
    { name: "របាយការណ៍សង្ខេប", path: "/reports/summary", icon: Layers },
    {
        name: "របាយការណ៍លម្អិត",
        path: "/reports/details",
        icon: FileSpreadsheet,
    },
];

const isReportsActive = computed(() => route.path.startsWith("/reports"));
const isReportOpen = ref(isReportsActive.value);

// បើក Dropdown ពេលចូល /reports និងបិទដោយស្វ័យប្រវត្តិពេលចាកចេញទៅម៉ឺនុយផ្សេង
watch(isReportsActive, (val) => {
    isReportOpen.value = val;
});

// ពេលចុចលើម៉ឺនុយមេផ្សេង បិទ Dropdown ភ្លាមៗ និងបិទ Mobile Sidebar
const handleMainNavClick = () => {
    isReportOpen.value = false;
    emit("close");
};

const isActive = (path) => {
    if (path === "/") return route.path === "/";
    return route.path.startsWith(path);
};
</script>

<template>
    <!-- Mobile Backdrop -->
    <div
        v-if="isOpen"
        class="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs transition-opacity lg:hidden print:hidden"
        @click="emit('close')"
    />

    <!-- Sidebar Container -->
    <aside
        :class="[
            'fixed inset-y-0 left-0 z-50 flex w-68 flex-col border-r border-slate-200/80 bg-white transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 print:hidden',
            isOpen ? 'translate-x-0' : '-translate-x-full',
        ]"
    >
        <!-- Brand Header -->
        <div
            class="flex h-16 items-center justify-between border-b border-slate-100 px-6"
        >
            <router-link
                to="/"
                class="flex items-center gap-3"
                @click="handleMainNavClick"
            >
                <div
                    class="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/20"
                >
                    <Wallet class="h-5 w-5" />
                </div>
                <div>
                    <span
                        class="block text-base font-bold tracking-tight text-slate-900"
                        >SplitPay</span
                    >
                    <span class="block text-[11px] font-medium text-slate-400"
                        >Expenses Tracker</span
                    >
                </div>
            </router-link>

            <button
                type="button"
                class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
                @click="emit('close')"
            >
                <X class="h-5 w-5" />
            </button>
        </div>

        <!-- Navigation Links -->
        <nav class="flex-1 space-y-1.5 overflow-y-auto px-4 py-5">
            <p class="px-3 pb-1 text-xs font-semibold text-slate-400">
                កម្មវិធី
            </p>

            <!-- ម៉ឺនុយមេធម្មតា (ចុចលើម៉ឺនុយណាមួយ នឹងបិទ Dropdown របាយការណ៍ស្វ័យប្រវត្តិ) -->
            <router-link
                v-for="item in navItems"
                :key="item.path"
                :to="item.path"
                @click="handleMainNavClick"
                :class="[
                    'group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-md font-medium transition-all',
                    isActive(item.path)
                        ? 'bg-emerald-50 text-emerald-700 font-semibold shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                ]"
            >
                <component
                    :is="item.icon"
                    :class="[
                        'h-5 w-5 shrink-0 transition-colors',
                        isActive(item.path)
                            ? 'text-emerald-600'
                            : 'text-slate-400 group-hover:text-slate-600',
                    ]"
                />
                <span>{{ item.name }}</span>
            </router-link>

            <!-- Dropdown៖ របាយការណ៍ចំណាយ -->
            <div>
                <button
                    type="button"
                    @click="isReportOpen = !isReportOpen"
                    :class="[
                        'group flex w-full cursor-pointer items-center justify-between rounded-lg px-3.5 py-2.5 text-md font-medium transition-all',
                        isReportsActive
                            ? 'bg-emerald-50 text-emerald-700 font-bold shadow-2xs'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                    ]"
                >
                    <div class="flex items-center gap-3">
                        <BarChart3
                            :class="[
                                'h-5 w-5 shrink-0 transition-colors',
                                isReportsActive
                                    ? 'text-emerald-600'
                                    : 'text-slate-400 group-hover:text-slate-600',
                            ]"
                        />
                        <span>របាយការណ៍ចំណាយ</span>
                    </div>

                    <ChevronDown
                        :class="[
                            'h-4 w-4 shrink-0 transition-transform duration-200',
                            isReportOpen
                                ? 'rotate-180 text-emerald-600'
                                : 'text-slate-400 group-hover:text-slate-600',
                        ]"
                    />
                </button>

                <!-- Sub-menu Items -->
                <Transition
                    enter-active-class="transition duration-150 ease-out"
                    enter-from-class="opacity-0 -translate-y-1"
                    enter-to-class="opacity-100 translate-y-0"
                    leave-active-class="transition duration-100 ease-in"
                    leave-from-class="opacity-100 translate-y-0"
                    leave-to-class="opacity-0 -translate-y-1"
                >
                    <div
                        v-if="isReportOpen"
                        class="mt-1.5 ml-4 space-y-1 border-l-2 border-slate-100 pl-3"
                    >
                        <router-link
                            v-for="sub in reportSubItems"
                            :key="sub.path"
                            :to="sub.path"
                            @click="emit('close')"
                            :class="[
                                'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-all',
                                route.path === sub.path
                                    ? 'bg-emerald-600 text-white font-bold shadow-2xs'
                                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                            ]"
                        >
                            <component
                                :is="sub.icon"
                                :class="[
                                    'h-4 w-4 shrink-0',
                                    route.path === sub.path
                                        ? 'text-white'
                                        : 'text-slate-400',
                                ]"
                            />
                            <span class="truncate">{{ sub.name }}</span>
                        </router-link>
                    </div>
                </Transition>
            </div>
        </nav>

        <!-- Bottom Logout Section -->
        <div class="border-t border-slate-100 p-4">
            <button
                type="button"
                @click="emit('logout')"
                class="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
            >
                <LogOut class="h-5 w-5 shrink-0" />
                <span>ចាកចេញពីប្រព័ន្ធ</span>
            </button>
        </div>
    </aside>
</template>
