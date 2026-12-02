<script setup lang="ts">
import type { Component } from "vue";
import { useStatusStore } from "@/stores/status";
import { useHeartMode } from "@/composables/useHeartMode";
import IconMaterialSymbolsHome from "~icons/material-symbols/home-rounded";
import IconSpHeartMode from "~icons/sp/heart-mode";
import IconMaterialSymbolsLibraryMusic from "~icons/material-symbols/library-music-rounded";
import IconMaterialSymbolsPerson from "~icons/material-symbols/person-rounded";

interface MobileTabItem {
  key: string;
  label: string;
  icon: Component;
  /** 目标路由，缺省时执行 action */
  path?: string;
  action?: () => void;
}

const router = useRouter();
const route = useRoute();
const status = useStatusStore();
const { t } = useI18n();
const { enterHeartMode } = useHeartMode();
const selectedActionKey = ref<string>();

watch(
  () => route.path,
  () => {
    selectedActionKey.value = undefined;
  },
);

/** 底栏四项：首页 / 心动模式 / 歌单 / 我的 */
const tabs = computed<MobileTabItem[]>(() => [
  {
    key: "home",
    label: t("mobile.tab.home"),
    icon: markRaw(IconMaterialSymbolsHome),
    path: "/",
  },
  {
    key: "heart",
    label: t("mobile.tab.heartMode"),
    icon: markRaw(IconSpHeartMode),
    action: () => {
      status.isPlayerExpanded = true;
      if (!status.heartMode) void enterHeartMode();
    },
  },
  {
    key: "playlists",
    label: t("mobile.tab.playlists"),
    icon: markRaw(IconMaterialSymbolsLibraryMusic),
    path: "/m/playlists",
  },
  {
    key: "profile",
    label: t("mobile.tab.profile"),
    icon: markRaw(IconMaterialSymbolsPerson),
    path: "/m/profile",
  },
]);

/** 当前高亮项，详情页不高亮 */
const activeKey = computed(() => {
  if (selectedActionKey.value === "heart" && status.heartMode) return "heart";
  const path = route.path;
  if (path === "/") return "home";
  if (path.startsWith("/m/playlists")) return "playlists";
  if (path.startsWith("/m/profile")) return "profile";
  return "";
});

/**
 * 切换底栏项
 * @param item - 被点击的底栏项
 */
const handleSelect = (item: MobileTabItem): void => {
  if (item.action) {
    selectedActionKey.value = item.key;
    item.action();
    return;
  }
  selectedActionKey.value = undefined;
  if (item.path && route.path !== item.path) void router.push(item.path);
};
</script>

<template>
  <nav class="shrink-0 border-t border-t-solid border-t-primary/10 bg-surface-panel">
    <div class="grid grid-cols-4 h-14">
      <button
        v-for="item in tabs"
        :key="item.key"
        type="button"
        class="group flex flex-col items-center justify-center gap-0.5 border-none bg-transparent select-none"
        :class="activeKey === item.key ? 'text-primary' : 'text-on-surface-variant/70'"
        @click="handleSelect(item)"
      >
        <span
          class="flex h-7 w-14 items-center justify-center rounded-full transition-colors duration-200"
          :class="
            activeKey === item.key
              ? 'bg-primary/16'
              : 'group-active:bg-on-surface/8 group-hover:bg-on-surface/6'
          "
        >
          <component :is="item.icon" class="size-5" />
        </span>
        <span class="text-[11px] leading-none font-medium">{{ item.label }}</span>
      </button>
    </div>
  </nav>
</template>
