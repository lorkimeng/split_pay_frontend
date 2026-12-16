<script setup>
import { ref, computed, watch } from "vue";
import { UserCheck, Save, ShieldAlert } from "lucide-vue-next";
import { showAlert } from "@/utils/alert";
import BaseModal from "@/components/common/BaseModal.vue";
import BaseButton from "@/components/common/BaseButton.vue";
import BaseSelect from "@/components/common/BaseSelect.vue";

const props = defineProps({
    isOpen: { type: Boolean, default: false },
    wallet: { type: Object, default: null },
    members: { type: Array, default: () => [] },
    submitting: { type: Boolean, default: false },
});

const emit = defineEmits(["close", "submit"]);

const holderId = ref("");
const isEnabled = ref(true);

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

const currentHolderId = computed(() =>
    String(props.wallet?.holder?.id || props.wallet?.holder_id || ""),
);

const hasChanges = computed(() => {
    if (!props.wallet) return false;
    return (
        String(holderId.value) !== currentHolderId.value ||
        Boolean(isEnabled.value) !== Boolean(props.wallet.is_enabled)
    );
});

watch(
    () => props.isOpen,
    (open) => {
        if (open && props.wallet) {
            holderId.value = currentHolderId.value;
            isEnabled.value = Boolean(props.wallet.is_enabled);
        }
    },
    { immediate: true },
);

const handleSubmit = () => {
    if (!holderId.value) {
        showAlert.toastError("សូមជ្រើសរើសអ្នកកាន់លុយរួម (Holder)!");
        return;
    }

    if (!hasChanges.value) {
        emit("close");
        return;
    }

    emit("submit", {
        holder_id: String(holderId.value),
        is_enabled: Boolean(isEnabled.value),
    });
};
</script>

<template>
    <BaseModal
        :show="isOpen"
        title="ការកំណត់កាបូបលុយរួម (Wallet Settings)"
        subtitle="ផ្លាស់ប្តូរអ្នកកាន់ថវិការួម ឬ បិទ/បើក ដំណើរការកាបូបលុយរបស់ក្រុម"
        @close="emit('close')"
    >
        <form @submit.prevent="handleSubmit" class="space-y-5">
            <!-- Update holder and/or status -->
            <div class="relative z-30">
                <label
                    class="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700"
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

                <p class="mt-1.5 text-[11px] text-slate-500">
                    អ្នកកាន់លុយរួមមានសិទ្ធិបញ្ចូលប្រាក់បន្ថែម (Top-up)
                    និងកែប្រែប្រតិបត្តិការដាក់ប្រាក់ក្នុងកាបូបនេះ។
                </p>
            </div>

            <!-- Toggle wallet status -->
            <div
                class="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3"
            >
                <div>
                    <p class="text-xs font-bold text-slate-800">
                        ស្ថានភាពដំណើរការកាបូបលុយ (Enabled)
                    </p>
                    <p class="text-[11px] text-slate-500">
                        បើក ឬ ផ្អាកការបញ្ចូលប្រាក់ និងការចំណាយតាមរយៈកាបូបនេះ
                    </p>
                </div>

                <input
                    v-model="isEnabled"
                    type="checkbox"
                    class="h-4 w-4 cursor-pointer rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
            </div>

            <!-- Warning when wallet is disabled -->
            <div
                v-if="!isEnabled"
                class="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-xs text-amber-800"
            >
                <ShieldAlert class="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <p>
                    នៅពេលកាបូបលុយត្រូវបាន
                    <strong>បិទ (Disabled)</strong>
                    នឹងមិនអាចធ្វើប្រតិបត្តិការដាក់ប្រាក់បន្ថែម ឬកាត់ចំណាយបានទេ
                    ប៉ុន្តែទិន្នន័យប្រវត្តិទាំងអស់នៅរក្សាទុកដដែល។
                </p>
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
                    :icon="Save"
                    :loading="submitting"
                    :disabled="!hasChanges"
                >
                    រក្សាទុកការផ្លាស់ប្តូរ
                </BaseButton>
            </div>
        </form>
    </BaseModal>
</template>
