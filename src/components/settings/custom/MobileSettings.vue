<script setup lang="ts">
import { useThemeStore } from "@/stores/theme";
import { useSettingsStore } from "@/stores/settings";
import { useSettingModel } from "@/settings/useSettingModel";

defineProps<{ highlightKey?: string }>();

const { t } = useI18n();
const theme = useThemeStore();
const settings = useSettingsStore();

/** OLED 纯黑背景 */
const oledBlack = useSettingModel({ store: "theme", path: "oledBlack" });
/** 音频输出是否与其他应用共享 */
const sharedAudio = useSettingModel({
  store: "settings",
  path: "system.player.audioOutputMode",
});

/** 跟随系统深浅色 */
const followSystem = computed({
  get: () => theme.mode === "system",
  set: (value: boolean) => {
    theme.mode = value ? "system" : theme.isDark ? "dark" : "light";
  },
});

/** 共享模式下与其它应用同时发声 */
const sharedOutput = computed({
  get: () => sharedAudio.value === "shared",
  set: (value: boolean) => {
    sharedAudio.value = value ? "shared" : "exclusive";
  },
});

/** 系统音频能力说明 */
const audioModeDesc = computed(() =>
  t(
    settings.system.player.audioOutputMode === "shared"
      ? "settings.mobile.sharedAudio.sharedDesc"
      : "settings.mobile.sharedAudio.exclusiveDesc",
  ),
);
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="rounded-xl border border-solid border-on-surface/10 p-4">
      <div class="flex items-center gap-3">
        <div class="min-w-0 flex-1">
          <div class="text-sm font-medium text-on-surface">
            {{ t("settings.mobile.followSystem.label") }}
          </div>
          <div class="mt-0.5 text-xs text-on-surface-variant/60">
            {{ t("settings.mobile.followSystem.description") }}
          </div>
        </div>
        <SSwitch v-model="followSystem" />
      </div>
    </div>

    <div class="rounded-xl border border-solid border-on-surface/10 p-4">
      <div class="flex items-center gap-3">
        <div class="min-w-0 flex-1">
          <div class="text-sm font-medium text-on-surface">
            {{ t("settings.mobile.oledBlack.label") }}
          </div>
          <div class="mt-0.5 text-xs text-on-surface-variant/60">
            {{ t("settings.mobile.oledBlack.description") }}
          </div>
        </div>
        <SSwitch v-model="oledBlack" :disabled="!theme.isDark" />
      </div>
    </div>

    <div class="rounded-xl border border-solid border-on-surface/10 p-4">
      <div class="flex items-center gap-3">
        <div class="min-w-0 flex-1">
          <div class="text-sm font-medium text-on-surface">
            {{ t("settings.mobile.sharedAudio.label") }}
          </div>
          <div class="mt-0.5 text-xs text-on-surface-variant/60">{{ audioModeDesc }}</div>
        </div>
        <SSwitch v-model="sharedOutput" />
      </div>
    </div>

    <div class="rounded-xl border border-solid border-on-surface/10 p-4">
      <div class="text-sm font-medium text-on-surface">
        {{ t("settings.mobile.platform.label") }}
      </div>
      <div class="mt-1 text-xs leading-relaxed text-on-surface-variant/60">
        {{ t("settings.mobile.platform.description") }}
      </div>
    </div>
  </div>
</template>
