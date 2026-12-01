<script setup lang="ts">
import { useStatusStore } from "@/stores/status";
import { useMediaStore } from "@/stores/media";
import { useFavorite } from "@/composables/useFavorite";
import { formatTime } from "@/utils/time";
import { fullPlayerContextKey } from "@/components/player/FullPlayer/context";
import PlayerLyric from "@/components/player/FullPlayer/shared/PlayerLyric.vue";
import * as player from "@/core/player";

const status = useStatusStore();
const media = useMediaStore();
const fav = useFavorite();
const { t } = useI18n();

/** 全屏播放器可见状态 */
const visible = computed(() => status.isPlayerExpanded);
/** 已加载歌词 */
const hasLyric = computed(() => media.parsedLyric.length > 0 || media.lyricLoading);
/** 歌词优先展示，无歌词时展示大封面 */
const lyricMode = ref(true);

watch(
  hasLyric,
  (value) => {
    lyricMode.value = value;
  },
  { immediate: true },
);

/**
 * 复用桌面全屏播放器的歌词组件，提供其依赖的壳层上下文
 * 歌词引擎保持与桌面端一致的排版、字号与逐字高亮
 */
const lyricMounted = ref(false);
const documentVisibility = useDocumentVisibility();
const contentActive = computed(
  () => status.isPlayerExpanded && lyricMode.value && documentVisibility.value === "visible",
);

provide(fullPlayerContextKey, {
  immersive: ref(false),
  lyricMounted,
  contentActive,
  onLyricReady: () => {},
  onBarEnter: () => {},
  onBarLeave: () => {},
});

watch(
  visible,
  (value) => {
    if (value) lyricMounted.value = true;
  },
  { immediate: true },
);

/** 播放进度百分比 */
const progress = computed(() =>
  status.duration > 0 ? Math.min(100, (status.position / status.duration) * 100) : 0,
);

/**
 * 拖拽进度条结束后的跳转
 * @param value - 目标播放位置（毫秒）
 */
const handleSeek = (value: number): void => {
  void player.seek(value);
};

/** 收起全屏播放器 */
const close = (): void => {
  status.isPlayerExpanded = false;
};

/** 封面与歌词视图切换 */
const toggleLyricMode = (): void => {
  if (hasLyric.value) lyricMode.value = !lyricMode.value;
};

/** 打开播放队列 */
const openQueue = (): void => {
  status.fullQueueOpen = true;
};

/** 循环切换播放模式：列表循环 → 单曲循环 → 随机播放 */
const cyclePlayMode = (): void => {
  if (status.shuffleMode === "on") {
    player.setShuffleMode("off");
    player.setRepeatMode("list");
    return;
  }
  if (status.repeatMode === "one") {
    player.setRepeatMode("list");
    player.setShuffleMode("on");
    return;
  }
  player.setRepeatMode("one");
};
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-transform duration-420 ease-[cubic-bezier(0.65,0,0.35,1)]"
      leave-active-class="transition-transform duration-360 ease-[cubic-bezier(0.65,0,0.35,1)]"
      enter-from-class="translate-y-full"
      leave-to-class="translate-y-full"
    >
      <div
        v-show="visible"
        class="fixed inset-0 z-200 flex flex-col overflow-hidden bg-app text-cover"
        style="--lp-color: rgb(var(--s-cover))"
      >
        <!-- 封面模糊背景 -->
        <div class="pointer-events-none absolute inset-0">
          <SImg
            v-if="media.track?.cover"
            :src="media.track.cover"
            :alt="media.track?.title"
            class="size-full scale-150 object-cover opacity-45 blur-3xl"
          />
          <div class="absolute inset-0 bg-gradient-to-b from-app/50 via-app/80 to-app" />
        </div>

        <!-- 顶部栏 -->
        <header
          class="relative z-10 flex shrink-0 items-center gap-2 px-3 pb-1"
          style="padding-top: calc(0.5rem + env(safe-area-inset-top))"
        >
          <SButton
            variant="tertiary"
            circle
            :size="40"
            :icon-size="22"
            :aria-label="t('player.collapse')"
            @click="close"
          >
            <template #icon><IconMaterialSymbolsKeyboardArrowDownRounded /></template>
          </SButton>
          <div class="flex-1 text-center text-[13px] font-medium text-cover/70">
            {{ t("mobile.player.nowPlaying") }}
          </div>
          <SButton
            variant="tertiary"
            circle
            :size="40"
            :icon-size="20"
            :aria-label="t('mobile.player.lyrics')"
            @click="toggleLyricMode"
          >
            <template #icon><IconMaterialSymbolsLyricsRounded /></template>
          </SButton>
        </header>

        <!-- 主体 -->
        <div class="relative z-10 flex min-h-0 flex-1 flex-col px-5 pb-2">
          <template v-if="media.track">
            <!-- 封面 -->
            <div
              class="flex shrink-0 justify-center"
              :class="lyricMode ? 'pt-1' : 'flex-1 items-center'"
            >
              <div
                class="overflow-hidden transition-all duration-400 ease-[cubic-bezier(0.65,0,0.35,1)]"
                :class="
                  lyricMode
                    ? 'w-14 rounded-lg shadow-lg'
                    : 'w-[72vw] max-w-80 rounded-2xl shadow-2xl'
                "
                @click="toggleLyricMode"
              >
                <SImg
                  :src="media.track.cover"
                  :alt="media.track.title"
                  class="aspect-square size-full"
                />
              </div>
            </div>

            <!-- 歌曲信息 -->
            <div class="mt-4 flex shrink-0 items-center gap-3">
              <div class="min-w-0 flex-1">
                <div class="truncate text-xl font-bold text-cover">{{ media.track.title }}</div>
                <div class="mt-0.5 truncate text-sm text-cover/60">
                  {{ media.track.artists?.map((artist) => artist.name).join(" / ") }}
                </div>
              </div>
              <SButton
                class="shrink-0"
                type="cover"
                variant="text"
                circle
                :size="36"
                :icon-size="22"
                :disabled="!fav.isSupported(media.track)"
                @click="fav.toggle(media.track)"
              >
                <template #icon>
                  <IconMaterialSymbolsFavoriteRounded v-if="fav.isLiked(media.track)" />
                  <IconMaterialSymbolsFavoriteOutlineRounded v-else />
                </template>
              </SButton>
            </div>

            <!-- 歌词：复用桌面全屏播放器的歌词组件 -->
            <div
              v-show="lyricMode"
              class="relative mt-2 flex min-h-0 flex-1 flex-col"
              @click="toggleLyricMode"
            >
              <PlayerLyric :visible="lyricMode" />
            </div>
          </template>

          <!-- 无歌曲 -->
          <div
            v-else
            class="flex flex-1 flex-col items-center justify-center gap-3 text-on-surface-variant/50"
          >
            <IconMaterialSymbolsMusicNoteRounded class="size-10" />
            <span class="text-sm">{{ t("mobile.player.noTrack") }}</span>
          </div>
        </div>

        <!-- 进度与控制 -->
        <div
          class="relative z-10 shrink-0 px-6"
          style="padding-bottom: calc(0.75rem + env(safe-area-inset-bottom))"
        >
          <SSlider
            :model-value="status.position"
            :min="0"
            :max="status.duration || 1"
            :step="100"
            :track-height="4"
            :thumb-size="12"
            :always-show-thumb="true"
            :show-popover="false"
            :disabled="!media.track"
            @drag-end="handleSeek"
          />
          <div
            class="mt-1 flex items-center justify-between text-[11px] tabular-nums text-cover/50"
          >
            <span>{{ formatTime(status.position) }}</span>
            <span>{{ formatTime(status.duration) }}</span>
          </div>
          <div class="mt-2 flex items-center justify-between px-2">
            <!-- 播放模式 -->
            <SButton
              type="cover"
              variant="ghost"
              circle
              :size="44"
              :icon-size="22"
              :aria-label="t('player.repeatMode')"
              @click="cyclePlayMode"
            >
              <template #icon>
                <IconLucideShuffle v-if="status.shuffleMode === 'on'" />
                <IconLucideRepeat1 v-else-if="status.repeatMode === 'one'" />
                <IconLucideRepeat v-else />
              </template>
            </SButton>
            <SButton
              type="cover"
              variant="ghost"
              circle
              :size="48"
              :icon-size="26"
              :aria-label="t('player.prev')"
              :disabled="!media.track"
              @click="player.prevTrack()"
            >
              <template #icon><IconMaterialSymbolsSkipPreviousRounded /></template>
            </SButton>
            <SButton
              type="cover"
              circle
              :size="64"
              :icon-size="34"
              :aria-label="status.isPlaying ? t('player.pause') : t('player.play')"
              :disabled="!media.track || status.isLoading"
              @click="player.togglePlay()"
            >
              <template #icon>
                <IconMaterialSymbolsPauseRounded v-if="status.isPlaying" />
                <IconMaterialSymbolsPlayArrowRounded v-else />
              </template>
            </SButton>
            <SButton
              type="cover"
              variant="ghost"
              circle
              :size="48"
              :icon-size="26"
              :aria-label="t('player.next')"
              :disabled="!media.track"
              @click="player.nextTrack()"
            >
              <template #icon><IconMaterialSymbolsSkipNextRounded /></template>
            </SButton>
            <!-- 播放列表 -->
            <SButton
              type="cover"
              variant="ghost"
              circle
              :size="44"
              :icon-size="22"
              :aria-label="t('mobile.player.queue')"
              @click="openQueue"
            >
              <template #icon><IconLucideListMusic /></template>
            </SButton>
          </div>
          <!-- 进度百分比读屏文本 -->
          <span class="sr-only">{{ progress }}%</span>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
