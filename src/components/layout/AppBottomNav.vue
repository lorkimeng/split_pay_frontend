<script setup>
import { useRoute } from "vue-router";
import {
    LayoutDashboard,
    Users,
    Wallet,
    ArrowLeftRight,
    BarChart3,
} from "lucide-vue-next";

const route = useRoute();

const items = [
    { name: "ទំព័រដើម", path: "/", icon: LayoutDashboard },
    { name: "ក្រុម", path: "/groups", icon: Users },
    { name: "ចំណាយ", path: "/expenses", icon: Wallet },
    { name: "ទូទាត់", path: "/settlements", icon: ArrowLeftRight },
    {
        name: "របាយការណ៍",
        path: "/reports/summary",
        matchPrefix: "/reports",
        icon: BarChart3,
    },
];

const isActive = (item) => {
    if (item.path === "/") return route.path === "/";
    if (item.matchPrefix) return route.path.startsWith(item.matchPrefix);
    return route.path.startsWith(item.path);
};
</script>

<template>
    <nav
        class="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-1.5 py-1.5 backdrop-blur-md lg:hidden print:hidden"
    >
        <div class="mx-auto flex max-w-lg items-center justify-around">
            <router-link
                v-for="item in items"
                :key="item.path"
                :to="item.path"
                :class="[
                    'flex flex-col items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-medium transition-colors',
                    isActive(item)
                        ? 'text-emerald-600 font-semibold'
                        : 'text-slate-500 hover:text-slate-800',
                ]"
            >
                <component
                    :is="item.icon"
                    :class="[
                        'h-5 w-5',
                        isActive(item) ? 'text-emerald-600' : 'text-slate-400',
                    ]"
                />
                <span>{{ item.name }}</span>
            </router-link>
        </div>
    </nav>
</template>
