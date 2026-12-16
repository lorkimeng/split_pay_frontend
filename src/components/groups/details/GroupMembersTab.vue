<script setup>
import { ref, computed } from "vue";
import { UserPlus, Crown, Trash2, Phone, Mail } from "lucide-vue-next";
import BaseCard from "@/components/common/BaseCard.vue";
import BaseButton from "@/components/common/BaseButton.vue";
import BaseSelect from "@/components/common/BaseSelect.vue";

const props = defineProps({
    group: { type: Object, required: true },
    availableUsers: { type: Array, default: () => [] },
    canManage: { type: Boolean, default: false },
    loadingUsers: { type: Boolean, default: false },
    updating: { type: Boolean, default: false },
});

const emit = defineEmits(["add-members", "change-role", "remove-member"]);

const selectedNewMemberIds = ref([]);

const creatorIdStr = computed(() => String(props.group?.creator?.id || ""));

// Show only users who are not already members of this group
const nonMemberOptions = computed(() => {
    const existingIds = new Set(
        (props.group?.members || []).map((m) => String(m.id)),
    );
    return (props.availableUsers || [])
        .filter((u) => !existingIds.has(String(u.id)))
        .map((u) => ({
            id: String(u.id),
            username: u.username,
            email: u.email || "",
        }));
});

const submitNewMembers = () => {
    emit("add-members", [...selectedNewMemberIds.value]);
    selectedNewMemberIds.value = [];
};
</script>

<template>
    <div class="space-y-4">
        <!-- Add new members form (for creator or ADMIN) -->
        <BaseCard
            v-if="canManage"
            title="បន្ថែមសមាជិកថ្មីចូលក្រុម"
            subtitle="ជ្រើសរើសអ្នកប្រើប្រាស់ក្នុងប្រព័ន្ធ (អាចជ្រើសរើសបានច្រើននាក់ក្នុងពេលតែមួយ)"
            class="relative z-30 overflow-visible!"
        >
            <div class="flex flex-col gap-3 sm:flex-row sm:items-start">
                <div class="relative z-50 flex-1">
                    <BaseSelect
                        v-model="selectedNewMemberIds"
                        :options="nonMemberOptions"
                        :multiple="true"
                        value-key="id"
                        label-key="username"
                        sub-label-key="email"
                        :loading="loadingUsers"
                        placeholder="ស្វែងរកតាមឈ្មោះគណនី ឬអ៊ីមែល..."
                    />
                </div>

                <BaseButton
                    variant="primary"
                    :icon="UserPlus"
                    :loading="updating"
                    size="lg"
                    :disabled="selectedNewMemberIds.length === 0"
                    @click="submitNewMembers"
                >
                    បន្ថែមសមាជិក
                    <span v-if="selectedNewMemberIds.length > 0">
                        ({{ selectedNewMemberIds.length }})
                    </span>
                </BaseButton>
            </div>
        </BaseCard>

        <!-- List of all members -->
        <BaseCard
            :title="`បញ្ជីសមាជិកក្នុងក្រុម (${group.members_count || 0} នាក់)`"
            subtitle="គ្រប់គ្រងតួនាទី និងសមាជិកដែលចូលរួមក្នុងក្រុមនេះ"
        >
            <div class="overflow-x-auto">
                <table class="w-full text-left text-sm">
                    <thead>
                        <tr
                            class="border-b border-slate-100 text-sm font-semibold text-slate-500"
                        >
                            <th class="pb-3 pt-1 pr-4">សមាជិក</th>
                            <th class="pb-3 pt-1 px-4">ទំនាក់ទំនង</th>
                            <th class="pb-3 pt-1 px-4">តួនាទី (Role)</th>
                            <th
                                v-if="canManage"
                                class="pb-3 pt-1 pl-4 text-right"
                            >
                                សកម្មភាព
                            </th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">
                        <tr
                            v-for="m in group.members || []"
                            :key="m.id"
                            class="hover:bg-slate-50/70"
                        >
                            <!-- Username -->
                            <td class="py-3 pr-4">
                                <div class="flex items-center gap-3">
                                    <div
                                        class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-sm font-bold text-emerald-700"
                                    >
                                        {{
                                            m.username
                                                ?.charAt(0)
                                                ?.toUpperCase() || "U"
                                        }}
                                    </div>
                                    <div>
                                        <p
                                            class="text-sm font-bold text-slate-900"
                                        >
                                            @{{ m.username }}
                                        </p>
                                        <p
                                            v-if="m.email"
                                            class="inline-flex items-center gap-1 text-[11px] text-slate-400"
                                        >
                                            <Mail class="h-3 w-3" />
                                            {{ m.email }}
                                        </p>
                                    </div>
                                </div>
                            </td>

                            <!-- Contact -->
                            <td class="py-3 px-4 text-sm text-slate-600">
                                <span
                                    v-if="m.phone"
                                    class="inline-flex items-center gap-1"
                                >
                                    <Phone class="h-3 w-3 text-slate-400" />
                                    {{ m.phone }}
                                </span>
                                <span v-else class="text-slate-400">—</span>
                            </td>

                            <!-- Role in group -->
                            <td class="py-3 px-4">
                                <span
                                    v-if="String(m.id) === creatorIdStr"
                                    class="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700"
                                >
                                    <Crown class="h-3 w-3" /> អ្នកបង្កើតក្រុម
                                </span>
                                <span
                                    v-else
                                    class="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600"
                                >
                                    MEMBER
                                </span>
                            </td>

                            <!-- Remove member button -->
                            <td v-if="canManage" class="py-3 pl-4 text-right">
                                <button
                                    v-if="String(m.id) !== creatorIdStr"
                                    type="button"
                                    :disabled="updating"
                                    title="ដកសមាជិកចេញពីក្រុម"
                                    @click="emit('remove-member', m)"
                                    class="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-50 cursor-pointer"
                                >
                                    <Trash2 class="h-4 w-4" />
                                </button>
                                <span v-else class="text-[11px] text-slate-400">
                                    មិនអាចដក
                                </span>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </BaseCard>
    </div>
</template>
