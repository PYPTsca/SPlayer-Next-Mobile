<script setup lang="ts">
import { useStatusStore } from "@/stores/status";
import { useMediaStore } from "@/stores/media";
import { fullPlayerContextKey } from "@/components/player/FullPlayer/context";
import AppleControls from "@/components/player/FullPlayer/layouts/apple/AppleControls.vue";
import PlayerCover from "@/components/player/FullPlayer/shared/PlayerCover.vue";
import PlayerLyric from "@/components/player/FullPlayer/shared/PlayerLyric.vue";
import { setPlayerExpanded } from "@/services/playerTransition";

const status = useStatusStore();
const media = useMediaStore();
const { t } = useI18n();

/** 全屏播放器可见状态 */
const visible = computed(() => status.isPlayerExpanded);
const isLyricPage = ref(false);

const lyricMounted = ref(false);
const documentVisibility = useDocumentVisibility();
const contentActive = computed(
  () => status.isPlayerExpanded && documentVisibility.value === "visible",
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
    if (value) {
      lyricMounted.value = true;
      isLyricPage.value = false;
    }
  },
  { immediate: true },
);

const close = (): void => setPlayerExpanded(false);
const returnToCover = (): void => {
  isLyricPage.value = false;
};

let touchStart: { x: number; y: number } | null = null;

const handleTouchStart = (event: TouchEvent): void => {
  const touch = event.changedTouches[0];
  if (touch) touchStart = { x: touch.clientX, y: touch.clientY };
};

const handleTouchEnd = (event: TouchEvent): void => {
  const start = touchStart;
  touchStart = null;
  const touch = event.changedTouches[0];
  if (!start || !touch) return;

  const deltaY = touch.clientY - start.y;
  const deltaX = touch.clientX - start.x;
  if (deltaY > 120 && deltaY > Math.abs(deltaX) * 1.2) setPlayerExpanded(false);
};

const handleTouchCancel = (): void => {
  touchStart = null;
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
        :style="{
          paddingTop: 'env(safe-area-inset-top)',
          paddingBottom: 'env(safe-area-inset-bottom)',
        }"
        @touchstart.passive="handleTouchStart"
        @touchend.passive="handleTouchEnd"
        @touchcancel="handleTouchCancel"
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

        <header class="relative z-10 flex h-14 shrink-0 items-center gap-3 px-3">
          <SButton
            variant="tertiary"
            circle
            :size="40"
            :icon-size="22"
            :aria-label="isLyricPage ? t('mobile.player.nowPlaying') : t('player.collapse')"
            @click="isLyricPage ? returnToCover() : close()"
          >
            <template #icon>
              <IconLucideChevronLeft v-if="isLyricPage" />
              <IconMaterialSymbolsKeyboardArrowDownRounded v-else />
            </template>
          </SButton>
          <div class="flex-1 text-center text-[13px] font-medium text-cover/70">
            {{ isLyricPage ? t("mobile.player.lyrics") : t("mobile.player.nowPlaying") }}
          </div>
          <div class="size-10 shrink-0" />
        </header>

        <div class="relative z-10 min-h-0 flex-1 overflow-hidden">
          <div
            class="flex h-full w-[200%] transition-transform duration-500 ease-[cubic-bezier(0.65,0,0.35,1)]"
            :style="{ transform: isLyricPage ? 'translateX(-50%)' : 'translateX(0)' }"
          >
            <!-- 封面与控制 -->
            <section
              class="flex h-full w-1/2 shrink-0 flex-col items-center justify-center gap-[4vh] px-5 pb-4"
            >
              <button
                type="button"
                class="w-[min(72vw,42vh)] shrink-0 overflow-hidden rounded-2xl border-none bg-transparent p-0 shadow-2xl"
                :aria-label="t('mobile.player.lyrics')"
                @click="isLyricPage = true"
              >
                <PlayerCover class="aspect-square w-full" />
              </button>
              <div class="w-full max-w-[460px]">
                <AppleControls />
              </div>
            </section>

            <!-- 歌词 -->
            <section class="flex h-full w-1/2 shrink-0 flex-col px-5 pb-4">
              <PlayerLyric :visible="isLyricPage" />
            </section>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
