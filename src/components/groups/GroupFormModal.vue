<script setup>
import { reactive, ref, watch, computed } from "vue";
import { X, Users, Save } from "lucide-vue-next";
import { useAuthStore } from "@/stores/authStore";
import { showAlert } from "@/utils/alert";
import BaseButton from "@/components/common/BaseButton.vue";
import BaseSelect from "@/components/common/BaseSelect.vue";

const props = defineProps({
    isOpen: { type: Boolean, default: false },
    editingGroup: { type: Object, default: null },
    availableUsers: { type: Array, default: () => [] },
    submitting: { type: Boolean, default: false },
    loadingUsers: { type: Boolean, default: false },
});

const emit = defineEmits(["close", "submit"]);

const authStore = useAuthStore();
const currentUserId = computed(() =>
    String(authStore.user?.id || authStore.user?._id || ""),
);

const form = reactive({
    name: "",
    description: "",
    members: [], // [{ user_id, username, email, role }]
});

// Array for BaseSelect multiple (includes all IDs including Creator)
const selectedMemberIds = ref([]);

const isEditMode = computed(() => Boolean(props.editingGroup?.id));

const creatorIdStr = computed(() =>
    isEditMode.value
        ? String(props.editingGroup?.creator?.id || "")
        : currentUserId.value,
);

// List of options for BaseSelect (includes Creator + availableUsers + existing members)
const memberOptions = computed(() => {
    const map = new Map();

    // 1. Add group creator
    if (creatorIdStr.value) {
        map.set(creatorIdStr.value, {
            id: creatorIdStr.value,
            username:
                props.editingGroup?.creator?.username ||
                authStore.user?.username ||
                "ខ្ញុំ",
            email:
                props.editingGroup?.creator?.email ||
                authStore.user?.email ||
                "",
        });
    }

    // 2. Add available users
    for (const u of props.availableUsers || []) {
        const uid = String(u.id || u._id || "");
        if (uid && !map.has(uid)) {
            map.set(uid, {
                id: uid,
                username: u.username || "Unknown",
                email: u.email || "",
            });
        }
    }

    // 3. Add existing members (if editing)
    for (const m of props.editingGroup?.members || []) {
        const uid = String(m.id || m.user_id || "");
        if (uid && !map.has(uid)) {
            map.set(uid, {
                id: uid,
                username: m.username || "Unknown",
                email: m.email || "",
            });
        }
    }

    return Array.from(map.values());
});

// Open Modal -> populate data
watch(
    () => [props.isOpen, props.editingGroup],
    ([open]) => {
        if (!open) return;

        if (props.editingGroup) {
            form.name = props.editingGroup.name || "";
            form.description = props.editingGroup.description || "";
            form.members = (props.editingGroup.members || []).map((m) => ({
                user_id: String(m.id),
                username: m.username || "Unknown",
                email: m.email || "",
                role:
                    String(m.id) === creatorIdStr.value
                        ? "ADMIN"
                        : m.role || "MEMBER",
            }));
            selectedMemberIds.value = form.members.map((m) =>
                String(m.user_id),
            );
        } else {
            form.name = "";
            form.description = "";
            form.members = [
                {
                    user_id: currentUserId.value,
                    username: authStore.user?.username || "ខ្ញុំ",
                    email: authStore.user?.email || "",
                    role: "ADMIN",
                },
            ];
            selectedMemberIds.value = currentUserId.value
                ? [currentUserId.value]
                : [];
        }
    },
    { immediate: true },
);

// Sync when selecting or removing members in BaseSelect multiple
watch(
    selectedMemberIds,
    (newIds) => {
        const creatorMember = form.members.find(
            (m) => String(m.user_id) === creatorIdStr.value,
        ) || {
            user_id: creatorIdStr.value,
            username:
                props.editingGroup?.creator?.username ||
                authStore.user?.username ||
                "ខ្ញុំ",
            email:
                props.editingGroup?.creator?.email ||
                authStore.user?.email ||
                "",
            role: "ADMIN",
        };

        const existingRoleMap = new Map(
            form.members.map((m) => [String(m.user_id), m.role]),
        );

        const nextMembers = [creatorMember];
        for (const rawId of newIds || []) {
            const uid = String(rawId);
            if (!uid || uid === creatorIdStr.value) continue;

            const opt = memberOptions.value.find((o) => String(o.id) === uid);
            nextMembers.push({
                user_id: uid,
                username: opt?.username || "Unknown",
                email: opt?.email || "",
                role: existingRoleMap.get(uid) || "MEMBER",
            });
        }

        form.members = nextMembers;
    },
    { deep: true },
);

const handleSubmit = () => {
    if (!form.name.trim()) {
        showAlert.toastError("សូមបញ្ចូលឈ្មោះក្រុម (Group Name) ជាមុនសិន!");
        return;
    }

    emit("submit", {
        name: form.name.trim(),
        description: form.description.trim() || null,
        members: form.members.map((m) => ({
            user_id: String(m.user_id),
            role: m.role,
        })),
    });
};
</script>

<template>
    <div
        v-if="isOpen"
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        @click.self="emit('close')"
    >
        <div
            class="w-full max-w-lg overflow-visible rounded-2xl bg-white shadow-xl"
        >
            <!-- Modal Header -->
            <div
                class="flex items-center justify-between border-b border-slate-100 px-6 py-4"
            >
                <div class="flex items-center gap-2.5">
                    <div
                        class="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"
                    >
                        <Users class="h-5 w-5" />
                    </div>
                    <div>
                        <h3 class="text-base font-bold text-slate-900">
                            {{
                                isEditMode
                                    ? "កែប្រែព័ត៌មានក្រុម"
                                    : "បង្កើតក្រុមថ្មី"
                            }}
                        </h3>
                        <p class="text-xs text-slate-500">
                            កំណត់ឈ្មោះក្រុម ការពិពណ៌នា និងសមាជិកចូលរួម
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    @click="emit('close')"
                    class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                >
                    <X class="h-5 w-5" />
                </button>
            </div>

            <!-- Modal Body -->
            <form
                novalidate
                class="space-y-4 p-6"
                @submit.prevent="handleSubmit"
            >
                <!-- Group Name -->
                <div>
                    <label
                        class="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                        ឈ្មោះក្រុម (Group Name)
                        <span class="text-rose-500">*</span>
                    </label>
                    <input
                        v-model="form.name"
                        type="text"
                        placeholder="ឧទាហរណ៍៖ ដើរលេងកំពត ៣ ថ្ងៃ"
                        class="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                    />
                </div>

                <!-- Description -->
                <div>
                    <label
                        class="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                        ការពិពណ៌នា (Description)
                    </label>
                    <textarea
                        v-model="form.description"
                        rows="2"
                        placeholder="បញ្ជាក់គោលបំណង ឬព័ត៌មានបន្ថែមអំពីក្រុម..."
                        class="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                    ></textarea>
                </div>

                <!-- Select Members (BaseSelect Multiple) -->
                <div>
                    <label
                        class="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                        ជ្រើសរើសសមាជិកក្រុម (អាចជ្រើសរើសបានច្រើន)
                    </label>
                    <BaseSelect
                        v-model="selectedMemberIds"
                        :options="memberOptions"
                        :multiple="true"
                        value-key="id"
                        label-key="username"
                        sub-label-key="email"
                        :locked-values="creatorIdStr ? [creatorIdStr] : []"
                        :loading="loadingUsers"
                        placeholder="ស្វែងរក និងជ្រើសរើសសមាជិក..."
                    />
                </div>

                <!-- Modal Footer -->
                <div
                    class="flex justify-end gap-2.5 border-t border-slate-100 pt-4"
                >
                    <BaseButton
                        type="button"
                        variant="ghost"
                        @click="emit('close')"
                    >
                        បោះបង់
                    </BaseButton>
                    <BaseButton
                        type="submit"
                        variant="primary"
                        :icon="Save"
                        :loading="submitting"
                    >
                        {{ isEditMode ? "រក្សាទុកការកែប្រែ" : "បង្កើតក្រុម" }}
                    </BaseButton>
                </div>
            </form>
        </div>
    </div>
</template>
