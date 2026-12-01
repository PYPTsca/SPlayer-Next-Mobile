<script setup lang="ts">
defineOptions({ name: "MobilePlaylists" });

import { usePlaylistStore } from "@/stores/playlist";
import { useUserStore } from "@/stores/user";
import { useStatusStore } from "@/stores/status";
import IconMaterialSymbolsFavoriteRounded from "~icons/material-symbols/favorite-rounded";
import IconMaterialSymbolsHistoryRounded from "~icons/material-symbols/history-rounded";
import IconMaterialSymbolsDownloadRounded from "~icons/material-symbols/download-rounded";
import IconMaterialSymbolsCloud from "~icons/material-symbols/cloud";
import IconMaterialSymbolsFolderRounded from "~icons/material-symbols/folder-rounded";
import IconMaterialSymbolsAnalyticsRounded from "~icons/material-symbols/analytics-rounded";

interface PlaylistCard {
  key: string;
  title: string;
  cover?: string;
  path: string;
}

const router = useRouter();
const { t } = useI18n();
const playlistStore = usePlaylistStore();
const userStore = useUserStore();
const status = useStatusStore();

/** 本地歌单 */
const localPlaylists = computed<PlaylistCard[]>(() =>
  playlistStore.playlists.map((playlist) => ({
    key: `local-${playlist.id}`,
    title: playlist.title,
    cover: playlist.cover ?? undefined,
    path: `/collection/local/playlist/${playlist.id}`,
  })),
);

/** 云端创建的歌单，首项为「我喜欢的音乐」故跳过 */
const onlinePlaylists = computed<PlaylistCard[]>(() =>
  userStore.createdPlaylists.slice(1).map((playlist) => ({
    key: `online-${playlist.id}`,
    title: playlist.name,
    cover: playlist.cover ?? undefined,
    path: `/collection/netease/playlist/${playlist.id}`,
  })),
);

/** 收藏的歌单 */
const subscribedPlaylists = computed<PlaylistCard[]>(() =>
  userStore.subscribedPlaylists.map((playlist) => ({
    key: `sub-${playlist.id}`,
    title: playlist.name,
    cover: playlist.cover ?? undefined,
    path: `/collection/netease/playlist/${playlist.id}`,
  })),
);

/** 顶部快捷入口 */
const entries = computed(() => [
  {
    key: "liked",
    label: t("nav.liked"),
    icon: markRaw(IconMaterialSymbolsFavoriteRounded),
    path: "/liked",
  },
  {
    key: "history",
    label: t("nav.history"),
    icon: markRaw(IconMaterialSymbolsHistoryRounded),
    path: "/history",
  },
  {
    key: "download",
    label: t("nav.download"),
    icon: markRaw(IconMaterialSymbolsDownloadRounded),
    path: "/download",
  },
  { key: "cloud", label: t("nav.cloud"), icon: markRaw(IconMaterialSymbolsCloud), path: "/cloud" },
  {
    key: "local",
    label: t("nav.library"),
    icon: markRaw(IconMaterialSymbolsFolderRounded),
    path: "/library",
  },
  {
    key: "stats",
    label: t("nav.stats"),
    icon: markRaw(IconMaterialSymbolsAnalyticsRounded),
    path: "/stats",
  },
]);

/** 新建歌单弹窗 */
const createOpen = ref(false);

/** 打开新建歌单 */
const handleCreate = (): void => {
  createOpen.value = true;
};

/**
 * 新建成功后跳转到歌单详情
 * @param playlistId - 新歌单 id
 */
const handleCreated = (playlistId: string): void => {
  status.myPlaylistSource = "local";
  void router.push(`/collection/local/playlist/${playlistId}`);
};

/**
 * 打开歌单
 * @param path - 歌单详情路由
 */
const openPlaylist = (path: string): void => {
  void router.push(path);
};
</script>

<template>
  <div class="h-full overflow-y-auto overscroll-contain">
    <div class="flex flex-col gap-5 px-4 pt-1 pb-6">
      <header class="flex items-center justify-between">
        <h1 class="text-2xl font-bold">{{ t("mobile.playlists.title") }}</h1>
        <SButton
          variant="tertiary"
          circle
          :size="36"
          :icon-size="20"
          :aria-label="t('mobile.playlists.create')"
          @click="handleCreate"
        >
          <template #icon><IconMaterialSymbolsAddRounded /></template>
        </SButton>
      </header>

      <!-- 快捷入口 -->
      <section class="grid grid-cols-3 gap-2">
        <button
          v-for="entry in entries"
          :key="entry.key"
          type="button"
          class="flex flex-col items-center justify-center gap-2 rounded-2xl border-none bg-on-surface/6 py-3 transition-colors active:bg-on-surface/12"
          @click="router.push(entry.path)"
        >
          <component :is="entry.icon" class="size-6 text-primary" />
          <span class="text-xs text-on-surface-variant">{{ entry.label }}</span>
        </button>
      </section>

      <!-- 本地歌单 -->
      <section class="flex flex-col gap-3">
        <h2 class="text-base font-semibold">{{ t("collection.localPlaylist") }}</h2>
        <div v-if="localPlaylists.length > 0" class="grid grid-cols-2 gap-3">
          <button
            v-for="item in localPlaylists"
            :key="item.key"
            type="button"
            class="flex flex-col gap-2 border-none bg-transparent text-left"
            @click="openPlaylist(item.path)"
          >
            <div class="aspect-square w-full overflow-hidden rounded-xl">
              <SImg :src="item.cover" :alt="item.title" class="size-full" />
            </div>
            <span class="line-clamp-2 text-[13px] leading-snug text-on-surface">
              {{ item.title }}
            </span>
          </button>
        </div>
        <p v-else class="text-sm text-on-surface-variant/50">{{ t("mobile.playlists.empty") }}</p>
      </section>

      <!-- 云端歌单 -->
      <section v-if="onlinePlaylists.length > 0" class="flex flex-col gap-3">
        <h2 class="text-base font-semibold">{{ t("collection.onlinePlaylist") }}</h2>
        <div class="grid grid-cols-2 gap-3">
          <button
            v-for="item in onlinePlaylists"
            :key="item.key"
            type="button"
            class="flex flex-col gap-2 border-none bg-transparent text-left"
            @click="openPlaylist(item.path)"
          >
            <div class="aspect-square w-full overflow-hidden rounded-xl">
              <SImg :src="item.cover" :alt="item.title" class="size-full" />
            </div>
            <span class="line-clamp-2 text-[13px] leading-snug text-on-surface">
              {{ item.title }}
            </span>
          </button>
        </div>
      </section>

      <!-- 收藏的歌单 -->
      <section v-if="subscribedPlaylists.length > 0" class="flex flex-col gap-3">
        <h2 class="text-base font-semibold">
          {{ t("collection.subscribed", { type: t("collection.playlist") }) }}
        </h2>
        <div class="grid grid-cols-2 gap-3">
          <button
            v-for="item in subscribedPlaylists"
            :key="item.key"
            type="button"
            class="flex flex-col gap-2 border-none bg-transparent text-left"
            @click="openPlaylist(item.path)"
          >
            <div class="aspect-square w-full overflow-hidden rounded-xl">
              <SImg :src="item.cover" :alt="item.title" class="size-full" />
            </div>
            <span class="line-clamp-2 text-[13px] leading-snug text-on-surface">
              {{ item.title }}
            </span>
          </button>
        </div>
      </section>
    </div>

    <PlaylistCreateDialog v-model:open="createOpen" mode="local" @created="handleCreated" />
  </div>
</template>
