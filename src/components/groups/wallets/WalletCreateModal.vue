<script setup>
import { ref, reactive, computed, watch } from "vue";
import { Wallet, UserCheck, Coins, Users } from "lucide-vue-next";
import { showAlert } from "@/utils/alert";
import BaseModal from "@/components/common/BaseModal.vue";
import BaseButton from "@/components/common/BaseButton.vue";
import BaseSelect from "@/components/common/BaseSelect.vue";
import {
    parseNumericValue,
    formatNumberInput,
    formatNumber,
} from "@/utils/formatters";

const props = defineProps({
    isOpen: { type: Boolean, default: false },
    members: { type: Array, default: () => [] },
    submitting: { type: Boolean, default: false },
});

const emit = defineEmits(["close", "submit"]);

const holderId = ref("");
const isEnabled = ref(true);

// Store input values for each member by user_id -> { amountDisplay: "", note: "" }
const depositInputs = reactive({});

const memberOptions = computed(() =>
    (props.members || [])
        .map((m) => {
            const rawUser = m.user || m;
            const id = String(
                rawUser.id || rawUser._id || m.user_id || m.id || "",
            );
            return {
                id,
                username: rawUser.username || m.username || "Unknown",
                email: rawUser.email || m.email || "",
                role: m.role || "MEMBER",
            };
        })
        .filter((m) => m.id !== "" && m.id !== "undefined"),
);

// Ensure each member has an object in depositInputs
const getRowState = (userId) => {
    if (!depositInputs[userId]) {
        depositInputs[userId] = {
            amountDisplay: "",
            note: "",
        };
    }
    return depositInputs[userId];
};

const onAmountInput = (userId, event) => {
    const row = getRowState(userId);
    const formatted = formatNumberInput(event.target.value);
    row.amountDisplay = formatted;
    event.target.value = formatted;
};

// Calculate total initial amount of all members
const totalInitialAmount = computed(() => {
    const sum = memberOptions.value.reduce((acc, m) => {
        const row = depositInputs[m.id];
        return acc + parseNumericValue(row?.amountDisplay);
    }, 0);
    return Number(sum.toFixed(2));
});

// Count members who have entered amount (> 0)
const contributingMembersCount = computed(
    () =>
        memberOptions.value.filter(
            (m) => parseNumericValue(depositInputs[m.id]?.amountDisplay) > 0,
        ).length,
);

// Set initial values when opening the modal
watch(
    () => props.isOpen,
    (open) => {
        if (open) {
            holderId.value = memberOptions.value[0]?.id || "";
            isEnabled.value = true;
            Object.keys(depositInputs).forEach((key) => {
                delete depositInputs[key];
            });
            memberOptions.value.forEach((m) => {
                depositInputs[m.id] = { amountDisplay: "", note: "" };
            });
        }
    },
    { immediate: true },
);

const handleSubmit = () => {
    if (!holderId.value) {
        showAlert.toastError("សូមជ្រើសរើសអ្នកកាន់លុយរួម (Holder) ជាមុនសិន!");
        return;
    }

    const validDeposits = [];
    for (const m of memberOptions.value) {
        const row = getRowState(m.id);
        const numericAmount = parseNumericValue(row.amountDisplay);

        if (numericAmount < 0) {
            showAlert.toastError(
                `ចំនួនទឹកប្រាក់របស់ @${m.username} មិនអាចតូចជាង 0 បានទេ!`,
            );
            return;
        }

        if (numericAmount > 0) {
            validDeposits.push({
                user_id: String(m.id),
                amount: Number(numericAmount.toFixed(2)),
                note: row.note?.trim() || null,
            });
        }
    }

    emit("submit", {
        holder_id: String(holderId.value),
        is_enabled: Boolean(isEnabled.value),
        deposits: validDeposits,
    });
};
</script>

<template>
    <BaseModal
        :show="isOpen"
        title="បង្កើតកាបូបលុយរួម (Create Group Wallet)"
        subtitle="កំណត់អ្នកកាន់ថវិការួម និងបញ្ចូលប្រាក់បញ្ញើដំបូងសម្រាប់សមាជិកក្នុងក្រុម"
        @close="emit('close')"
    >
        <form @submit.prevent="handleSubmit" class="space-y-5">
            <!-- 1. Select Wallet Holder -->
            <div class="relative z-30">
                <label
                    class="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-slate-700"
                >
                    <UserCheck class="h-3.5 w-3.5 text-emerald-600" />
                    <span>អ្នកកាន់លុយរួម (Wallet Holder)</span>
                    <span class="text-rose-500">*</span>
                </label>

                <BaseSelect
                    v-model="holderId"
                    :options="memberOptions"
                    :multiple="false"
                    value-key="id"
                    label-key="username"
                    sub-label-key="email"
                    placeholder="ជ្រើសរើសសមាជិកដែលជាអ្នកកាន់លុយ..."
                />
            </div>

            <!-- 2. Enable/Disable Status -->
            <div
                class="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3"
            >
                <div>
                    <p class="text-sm font-bold text-slate-800">
                        បើកដំណើរការកាបូបលុយភ្លាមៗ
                    </p>
                    <p class="text-[11px] text-slate-500">
                        អនុញ្ញាតឱ្យសមាជិកដាក់ប្រាក់
                        និងប្រើប្រាស់ថវិកាក្នុងកាបូបនេះ
                    </p>
                </div>

                <input
                    v-model="isEnabled"
                    type="checkbox"
                    class="h-4 w-4 cursor-pointer rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
            </div>

            <!-- 3. List of all members for initial deposit -->
            <div class="space-y-3 border-t border-slate-100 pt-4">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h4
                            class="flex items-center gap-1.5 text-sm font-bold text-slate-800"
                        >
                            <Coins class="h-3.5 w-3.5 text-emerald-600" />
                            <span>
                                ការដាក់ប្រាក់ដំបូងតាមសមាជិក ({{
                                    memberOptions.length
                                }}
                                នាក់)
                            </span>
                        </h4>
                        <p class="text-[11px] text-slate-500">
                            បំពេញចំនួនទឹកប្រាក់សម្រាប់សមាជិកដែលបានចូលរួម
                            (ទុកទទេប្រសិនបើមិនទាន់ដាក់ប្រាក់)
                        </p>
                    </div>

                    <span
                        v-if="contributingMembersCount > 0"
                        class="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700"
                    >
                        បានបញ្ចូល {{ contributingMembersCount }}/{{
                            memberOptions.length
                        }}
                        នាក់
                    </span>
                </div>

                <!-- Table of all members for initial deposit (Loop directly from memberOptions) -->
                <div
                    v-if="memberOptions.length > 0"
                    class="max-h-64 space-y-2 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/50 p-3"
                >
                    <div
                        v-for="m in memberOptions"
                        :key="m.id"
                        class="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-white p-2.5 transition-colors sm:grid-cols-2 sm:items-center"
                        :class="{
                            'border-emerald-300 bg-emerald-50/20':
                                parseNumericValue(
                                    getRowState(m.id).amountDisplay,
                                ) > 0,
                        }"
                    >
                        <!-- Column 1: Member Name -->
                        <div class="flex min-w-0 items-center gap-2.5">
                            <div
                                class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700"
                            >
                                {{
                                    m.username?.charAt(0)?.toUpperCase() || "U"
                                }}
                            </div>
                            <div class="min-w-0">
                                <p
                                    class="truncate text-xs font-bold text-slate-800"
                                >
                                    @{{ m.username }}
                                </p>
                                <p class="truncate text-[10px] text-slate-400">
                                    {{ m.email || m.role }}
                                </p>
                            </div>
                        </div>

                        <!-- Column 2: Amount Input (Formatted 1,000) -->
                        <div>
                            <input
                                :value="getRowState(m.id).amountDisplay"
                                type="text"
                                inputmode="decimal"
                                placeholder="0"
                                @input="onAmountInput(m.id, $event)"
                                class="w-full rounded-lg border border-slate-200 px-3 py-2 text-right text-xs font-semibold text-slate-800 focus:border-emerald-500 focus:outline-none"
                            />
                        </div>
                    </div>
                </div>

                <div
                    v-else
                    class="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-6 text-center text-xs text-slate-400"
                >
                    <Users class="mb-1.5 h-5 w-5 text-slate-300" />
                    មិនមានទិន្នន័យសមាជិកនៅក្នុងក្រុមនេះទេ
                </div>

                <!-- សរុបទឹកប្រាក់ដំបូង -->
                <div
                    class="flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50/60 px-4 py-2.5 text-xs"
                >
                    <span class="font-semibold text-slate-700">
                        សរុបទឹកប្រាក់ដាក់ចូលដំបូង៖
                    </span>
                    <span class="text-sm font-bold text-emerald-700">
                        {{ formatNumber(totalInitialAmount) }}
                    </span>
                </div>
            </div>

            <!-- Footer Buttons -->
            <div
                class="flex items-center justify-end gap-2 border-t border-slate-100 pt-4"
            >
                <BaseButton
                    type="button"
                    variant="secondary"
                    :disabled="submitting"
                    @click="emit('close')"
                >
                    បោះបង់
                </BaseButton>

                <BaseButton
                    type="submit"
                    variant="primary"
                    :icon="Wallet"
                    :loading="submitting"
                >
                    បង្កើតកាបូបលុយ
                </BaseButton>
            </div>
        </form>
    </BaseModal>
</template>
