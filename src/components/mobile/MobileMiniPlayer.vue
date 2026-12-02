<script setup lang="ts">
import { useStatusStore } from "@/stores/status";
import { useMediaStore } from "@/stores/media";
import { useFavorite } from "@/composables/useFavorite";
import * as player from "@/core/player";

const status = useStatusStore();
const media = useMediaStore();
const fav = useFavorite();
const { t } = useI18n();

/** 有歌曲且未展开全屏播放器时显示 */
const visible = computed(() => !!media.track && !status.isPlayerExpanded);

/** 播放进度百分比 */
const progress = computed(() =>
  status.duration > 0 ? Math.min(100, (status.position / status.duration) * 100) : 0,
);

/** 歌手名 */
const artists = computed(
  () => media.track?.artists?.map((artist) => artist.name).join(" / ") ?? "",
);

/** 展开全屏播放器 */
const expand = (): void => {
  status.isPlayerExpanded = true;
};

/** 打开播放队列 */
const openQueue = (): void => {
  status.fullQueueOpen = true;
};
</script>

<template>
  <Transition
    enter-active-class="transition-all duration-300 ease-out"
    leave-active-class="transition-all duration-200 ease-in"
    enter-from-class="translate-y-3 opacity-0"
    leave-to-class="translate-y-3 opacity-0"
  >
    <div
      v-if="visible"
      class="fixed inset-x-0 z-40 bg-surface-panel"
      style="bottom: calc(3.5rem + env(safe-area-inset-bottom))"
    >
      <!-- 进度条置于操作栏顶部 -->
      <div class="h-[3px] w-full bg-on-surface/10">
        <div
          class="h-full bg-primary transition-[width] duration-200"
          :style="{ width: `${progress}%` }"
        />
      </div>
      <div class="flex items-center gap-2 px-2.5 py-2" @click="expand">
        <!-- 封面 -->
        <div class="size-10 shrink-0 overflow-hidden rounded-md">
          <SImg :src="media.track?.cover" :alt="media.track?.title" class="size-full" />
        </div>
        <!-- 标题与作者 -->
        <div class="min-w-0 flex-1">
          <div class="truncate text-[13px] font-medium text-on-surface">
            {{ media.track?.title ?? t("mobile.player.unknownTrack") }}
          </div>
          <div class="truncate text-[11px] text-on-surface-variant/60">{{ artists }}</div>
        </div>
        <!-- 喜欢 -->
        <SButton
          class="shrink-0"
          type="primary"
          variant="text"
          circle
          :size="34"
          :icon-size="18"
          :disabled="!media.track || !fav.isSupported(media.track)"
          @click.stop="media.track && fav.toggle(media.track)"
        >
          <template #icon>
            <IconMaterialSymbolsFavoriteRounded v-if="media.track && fav.isLiked(media.track)" />
            <IconMaterialSymbolsFavoriteOutlineRounded v-else />
          </template>
        </SButton>
        <!-- 上一首 -->
        <SButton
          class="shrink-0"
          variant="tertiary"
          circle
          :size="34"
          :icon-size="20"
          :aria-label="t('player.prev')"
          @click.stop="player.prevTrack()"
        >
          <template #icon><IconMaterialSymbolsSkipNextRounded /></template>
        </SButton>
        <!-- 播放 / 暂停 -->
        <SButton
          class="shrink-0"
          type="primary"
          circle
          :size="40"
          :icon-size="22"
          :aria-label="status.isPlaying ? t('player.pause') : t('player.play')"
          :disabled="status.isLoading"
          @click.stop="player.togglePlay()"
        >
          <template #icon>
            <IconMaterialSymbolsPauseRounded v-if="status.isPlaying" />
            <IconMaterialSymbolsPlayArrowRounded v-else />
          </template>
        </SButton>
        <!-- 下一首 -->
        <SButton
          class="shrink-0"
          variant="tertiary"
          circle
          :size="34"
          :icon-size="20"
          :aria-label="t('player.next')"
          @click.stop="player.nextTrack()"
        >
          <template #icon><IconMaterialSymbolsSkipNextRounded /></template>
        </SButton>
        <!-- 播放列表 -->
        <SButton
          class="shrink-0"
          variant="tertiary"
          circle
          :size="34"
          :icon-size="20"
          :aria-label="t('mobile.player.queue')"
          @click.stop="openQueue"
        >
          <template #icon><IconLucideListMusic /></template>
        </SButton>
      </div>
    </div>
  </Transition>
</template>
