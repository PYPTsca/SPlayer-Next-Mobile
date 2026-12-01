<script setup lang="ts">
defineOptions({ name: "MobileProfile" });

import { useUserStore } from "@/stores/user";
import { useThemeStore } from "@/stores/theme";
import { useSettingsDialog } from "@/settings/useSettingsDialog";
import { dialog } from "@/composables/useDialog";
import { toast } from "@/composables/useToast";
import IconLucideSun from "~icons/lucide/sun";
import IconLucideSmartphone from "~icons/lucide/smartphone";
import IconMaterialSymbolsSettingsRounded from "~icons/material-symbols/settings-rounded";
import IconMaterialSymbolsAnalyticsRounded from "~icons/material-symbols/analytics-rounded";
import IconMaterialSymbolsInfoRounded from "~icons/material-symbols/info-rounded";
import vipImg from "@/assets/images/vip.png";

const router = useRouter();
const { t } = useI18n();
const user = useUserStore();
const theme = useThemeStore();
const settingsDialog = useSettingsDialog();

const loginOpen = ref(false);

/** 是否 VIP */
const isVip = computed(() => !!user.profile?.vipType && user.profile.vipType !== 0);

/** 收藏计数 */
const stats = computed(() => [
  {
    key: "playlist" as const,
    label: t("collection.playlist"),
    value:
      (user.subcount.createdPlaylistCount || 0) + (user.subcount.subPlaylistCount || 0) ||
      user.playlists.length,
  },
  { key: "album" as const, label: t("collection.album"), value: user.albums.length },
  {
    key: "artist" as const,
    label: t("artist.label"),
    value: user.subcount.artistCount ?? user.artists.length,
  },
]);

/** 主题模式文案 */
const themeLabel = computed(() => {
  if (theme.mode === "light") return t("settings.themeMode.light");
  if (theme.mode === "dark") return t("settings.themeMode.dark");
  return t("settings.themeMode.system");
});

/** 设置项列表 */
const menuItems = computed(() => [
  {
    key: "settings",
    label: t("nav.globalSettings"),
    icon: markRaw(IconMaterialSymbolsSettingsRounded),
    onClick: () => settingsDialog.show("general"),
  },
  {
    key: "stats",
    label: t("nav.stats"),
    icon: markRaw(IconMaterialSymbolsAnalyticsRounded),
    onClick: () => router.push("/stats"),
  },
  {
    key: "theme",
    label: themeLabel.value,
    icon: markRaw(IconLucideSun),
    onClick: () => theme.cycleMode(),
  },
  {
    key: "mobile",
    label: t("mobile.profile.mobileSettings"),
    icon: markRaw(IconLucideSmartphone),
    onClick: () => settingsDialog.show("mobile"),
  },
  {
    key: "about",
    label: t("mobile.profile.about"),
    icon: markRaw(IconMaterialSymbolsInfoRounded),
    onClick: () => settingsDialog.show("about"),
  },
]);

/**
 * 打开收藏分类
 * @param key - 收藏类型
 */
const handleStatClick = (key: "playlist" | "album" | "artist"): void => {
  void router.push({ path: "/favorites", query: { tab: key } });
};

/** 登录或打开登录弹窗 */
const handleLogin = (): void => {
  if (!user.isLoggedIn) loginOpen.value = true;
};

/** 退出登录 */
const handleLogout = async (): Promise<void> => {
  const ok = await dialog.confirm({
    title: t("login.logoutConfirmTitle"),
    content: t("login.logoutConfirmDesc"),
    type: "warning",
  });
  if (!ok) return;
  await user.logout();
  toast.success(t("login.logoutDone"));
};
</script>

<template>
  <div class="h-full overflow-y-auto overscroll-contain">
    <div class="flex flex-col gap-5 px-4 pt-1 pb-6">
      <!-- 账号卡片 -->
      <section class="flex items-center gap-3 rounded-2xl bg-on-surface/6 p-4" @click="handleLogin">
        <div class="size-14 shrink-0 overflow-hidden rounded-full bg-on-surface/10">
          <img
            v-if="user.profile?.avatarUrl"
            :src="user.profile.avatarUrl"
            alt="avatar"
            class="size-full object-cover"
            referrerpolicy="no-referrer"
          />
          <div v-else class="flex size-full items-center justify-center text-on-surface-variant/60">
            <IconMaterialSymbolsPersonRounded class="size-7" />
          </div>
        </div>
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-1.5">
            <span class="truncate text-lg font-semibold">
              {{
                user.isLoggedIn
                  ? user.profile?.nickname || t("login.unknownUser")
                  : t("mobile.profile.clickLogin")
              }}
            </span>
            <img v-if="isVip" :src="vipImg" alt="VIP" class="h-4 shrink-0" />
          </div>
          <div class="mt-0.5 flex items-center gap-2 text-xs text-on-surface-variant/60">
            <span v-if="user.level !== undefined">Lv.{{ user.level }}</span>
            <span v-if="user.isLoggedIn" class="truncate">
              {{ user.profile?.signature || t("mobile.profile.noSignature") }}
            </span>
            <span v-else>{{ t("mobile.profile.loginHint") }}</span>
          </div>
        </div>
        <SButton
          v-if="user.isLoggedIn"
          class="shrink-0"
          variant="tertiary"
          size="small"
          round
          @click.stop="handleLogout"
        >
          {{ t("login.logout") }}
        </SButton>
      </section>

      <!-- 收藏计数 -->
      <section class="grid grid-cols-3 gap-2">
        <button
          v-for="item in stats"
          :key="item.key"
          type="button"
          class="flex flex-col items-center gap-1 rounded-2xl border-none bg-on-surface/6 py-3 transition-colors active:bg-on-surface/12"
          @click="handleStatClick(item.key)"
        >
          <span class="text-xl font-bold tabular-nums">{{ item.value }}</span>
          <span class="text-xs text-on-surface-variant/60">{{ item.label }}</span>
        </button>
      </section>

      <!-- 功能入口 -->
      <section class="flex flex-col overflow-hidden rounded-2xl bg-on-surface/6">
        <button
          v-for="(item, index) in menuItems"
          :key="item.key"
          type="button"
          class="flex items-center gap-3 border-none bg-transparent px-4 py-3.5 text-left transition-colors active:bg-on-surface/8"
          :class="index > 0 ? 'border-t border-t-solid border-t-on-surface/6' : ''"
          @click="item.onClick()"
        >
          <component :is="item.icon" class="size-5 shrink-0 text-on-surface-variant" />
          <span class="flex-1 text-sm text-on-surface">{{ item.label }}</span>
          <IconLucideChevronRight class="size-4 shrink-0 text-on-surface-variant/40" />
        </button>
      </section>
    </div>

    <LoginDialog v-model:open="loginOpen" />
  </div>
</template>
