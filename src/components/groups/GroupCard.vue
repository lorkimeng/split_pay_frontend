<script setup>
import { computed } from "vue";
import {
    Users,
    Crown,
    UserCheck,
    Eye,
    Pencil,
    Trash2,
    Calendar,
} from "lucide-vue-next";
import { useAuthStore } from "@/stores/authStore";
import { formatShortDate } from "@/utils/formatters";
import BaseCard from "@/components/common/BaseCard.vue";

const props = defineProps({
    group: { type: Object, required: true },
});

const emit = defineEmits(["view", "edit", "delete"]);

const authStore = useAuthStore();
const currentUserId = computed(() =>
    String(authStore.user?.id || authStore.user?._id || ""),
);

const canEdit = computed(() => {
    if (props.group.is_creator) return true;
    return (props.group.members || []).some(
        (m) => String(m.id) === currentUserId.value && m.role === "ADMIN",
    );
});
</script>

<template>
    <BaseCard
        class="flex flex-col justify-between transition-all hover:border-emerald-200 hover:shadow-md"
    >
        <div>
            <!-- Header: Group Initials + Name + Role Badge -->
            <div class="flex items-start justify-between gap-3">
                <div class="flex min-w-0 items-center gap-3">
                    <div
                        class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-base font-bold text-emerald-700"
                    >
                        {{ group.name?.charAt(0)?.toUpperCase() || "G" }}
                    </div>
                    <div class="min-w-0">
                        <h3
                            @click="emit('view', group)"
                            class="truncate text-base font-bold text-slate-900 hover:text-emerald-700 cursor-pointer"
                        >
                            {{ group.name }}
                        </h3>
                        <p class="mt-0.5 text-xs text-slate-500">
                            បង្កើតដោយ៖
                            <span class="font-medium text-slate-700">
                                @{{ group.creator?.username || "Unknown" }}
                            </span>
                        </p>
                    </div>
                </div>

                <span
                    v-if="group.is_creator"
                    class="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700"
                >
                    <Crown class="h-3 w-3" /> អ្នកបង្កើត
                </span>
                <span
                    v-else-if="canEdit"
                    class="inline-flex shrink-0 items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700"
                >
                    <UserCheck class="h-3 w-3" /> Admin
                </span>
                <span
                    v-else
                    class="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600"
                >
                    <UserCheck class="h-3 w-3" /> សមាជិក
                </span>
            </div>

            <!-- Description -->
            <p class="mt-3 line-clamp-2 min-h-10 text-xs text-slate-500">
                {{ group.description || "មិនមានការពិពណ៌នាសម្រាប់ក្រុមនេះទេ។" }}
            </p>

            <!-- Avatar Stack -->
            <div class="mt-4 flex items-center justify-between">
                <div class="flex -space-x-2 overflow-hidden">
                    <div
                        v-for="member in (group.members || []).slice(0, 5)"
                        :key="member.id"
                        :title="`@${member.username} (${member.role})`"
                        class="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-slate-100 text-[11px] font-bold text-slate-700"
                    >
                        {{ member.username?.charAt(0)?.toUpperCase() || "U" }}
                    </div>
                    <div
                        v-if="(group.members_count || 0) > 5"
                        class="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-emerald-100 text-[10px] font-bold text-emerald-700"
                    >
                        +{{ group.members_count - 5 }}
                    </div>
                </div>

                <span
                    class="inline-flex items-center gap-1 text-xs font-medium text-slate-600"
                >
                    <Users class="h-3.5 w-3.5 text-slate-400" />
                    {{ group.members_count || 0 }} សមាជិក
                </span>
            </div>
        </div>

        <!-- Footer: Date & Action Buttons -->
        <div
            class="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5"
        >
            <span
                class="inline-flex items-center gap-1 text-[11px] text-slate-400"
            >
                <Calendar class="h-3 w-3" />
                {{ formatShortDate(group.created_at) }}
            </span>

            <div class="flex items-center gap-1.5">
                <button
                    type="button"
                    title="មើលព័ត៌មានលម្អិត"
                    @click="emit('view', group)"
                    class="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
                >
                    <Eye class="h-4 w-4" />
                </button>

                <button
                    v-if="canEdit"
                    type="button"
                    title="កែប្រែក្រុម"
                    @click="emit('edit', group)"
                    class="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                >
                    <Pencil class="h-4 w-4" />
                </button>

                <button
                    v-if="group.is_creator"
                    type="button"
                    title="លុបក្រុម"
                    @click="emit('delete', group)"
                    class="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                >
                    <Trash2 class="h-4 w-4" />
                </button>
            </div>
        </div>
    </BaseCard>
</template>
