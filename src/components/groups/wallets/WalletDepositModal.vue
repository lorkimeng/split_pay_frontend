<script setup>
import { ref, computed, watch } from "vue";
import { PlusCircle, Save, User, Coins, FileText } from "lucide-vue-next";
import { parseNumericValue, formatNumberInput } from "@/utils/formatters";
import { showAlert } from "@/utils/alert";
import BaseModal from "@/components/common/BaseModal.vue";
import BaseButton from "@/components/common/BaseButton.vue";
import BaseSelect from "@/components/common/BaseSelect.vue";

const props = defineProps({
    isOpen: { type: Boolean, default: false },
    deposit: { type: Object, default: null }, // null = Add mode, Object = Edit mode
    members: { type: Array, default: () => [] },
    defaultUserId: { type: String, default: "" },
    submitting: { type: Boolean, default: false },
});

const emit = defineEmits(["close", "submit"]);

const userId = ref("");
const amountDisplay = ref("");

const isEditMode = computed(() => Boolean(props.deposit?.id));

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

const onAmountInput = (event) => {
    const formatted = formatNumberInput(event.target.value);
    amountDisplay.value = formatted;
    event.target.value = formatted;
};

watch(
    [() => props.isOpen, () => props.deposit],
    ([open]) => {
        if (!open) return;

        if (props.deposit) {
            userId.value = String(
                props.deposit.user?.id || props.deposit.user_id || "",
            );
            amountDisplay.value = formatNumberInput(props.deposit.amount);
        } else {
            userId.value =
                props.defaultUserId || memberOptions.value[0]?.id || "";
            amountDisplay.value = "";
        }
    },
    { immediate: true },
);

const handleSubmit = () => {
    if (!userId.value) {
        showAlert.toastError("សូមជ្រើសរើសសមាជិកដែលដាក់ប្រាក់!");
        return;
    }

    const numericAmount = parseNumericValue(amountDisplay.value);
    if (numericAmount <= 0) {
        showAlert.toastError("ចំនួនទឹកប្រាក់ត្រូវតែធំជាង 0!");
        return;
    }

    emit("submit", {
        user_id: String(userId.value),
        amount: Number(numericAmount.toFixed(2)),
    });
};
</script>

<template>
    <BaseModal
        :show="isOpen"
        :title="
            isEditMode
                ? 'កែប្រែប្រតិបត្តិការដាក់ប្រាក់ (Edit Deposit)'
                : 'ដាក់ប្រាក់បន្ថែមចូលកាបូបរួម (Top-up Deposit)'
        "
        :subtitle="
            isEditMode
                ? 'កែសម្រួលសមាជិក ចំនួនទឹកប្រាក់ ឬកំណត់ចំណាំនៃប្រតិបត្តិការនេះ'
                : 'បញ្ចូលប្រាក់បន្ថែមពីសមាជិកទៅក្នុងកាបូបលុយរួមរបស់ក្រុម'
        "
        @close="emit('close')"
    >
        <form @submit.prevent="handleSubmit" class="space-y-4">
            <!-- 1. Select member -->
            <div class="relative z-30">
                <label
                    class="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700"
                >
                    <User class="h-3.5 w-3.5 text-emerald-600" />
                    <span>សមាជិកដាក់ប្រាក់</span>
                    <span class="text-rose-500">*</span>
                </label>

                <BaseSelect
                    v-model="userId"
                    :options="memberOptions"
                    :multiple="false"
                    value-key="id"
                    label-key="username"
                    sub-label-key="email"
                    placeholder="ជ្រើសរើសសមាជិក..."
                />
            </div>

            <!-- 2. Amount (Formatted 1,000) -->
            <div>
                <label
                    class="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700"
                >
                    <Coins class="h-3.5 w-3.5 text-emerald-600" />
                    <span>ចំនួនទឹកប្រាក់</span>
                    <span class="text-rose-500">*</span>
                </label>

                <input
                    :value="amountDisplay"
                    type="text"
                    inputmode="decimal"
                    placeholder="0"
                    @input="onAmountInput"
                    class="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-right text-sm font-bold text-slate-800 focus:border-emerald-500 focus:outline-none"
                />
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
                    :icon="isEditMode ? Save : PlusCircle"
                    :loading="submitting"
                >
                    {{ isEditMode ? "រក្សាទុកការកែប្រែ" : "បញ្ចូលប្រាក់" }}
                </BaseButton>
            </div>
        </form>
    </BaseModal>
</template>
