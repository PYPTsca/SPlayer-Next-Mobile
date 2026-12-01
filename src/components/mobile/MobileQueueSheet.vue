<script setup lang="ts">
import { queue } from "@/stores/queue";
import { useStatusStore } from "@/stores/status";
import * as player from "@/core/player";

const status = useStatusStore();
const { t } = useI18n();

/** 队列面板可见状态复用全屏播放器的队列开关 */
const visible = computed(() => status.fullQueueOpen);

/** 队列曲目 */
const items = computed(() => queue.value);

/** 收起面板 */
const close = (): void => {
  status.fullQueueOpen = false;
};

/**
 * 播放队列中的指定曲目
 * @param index - 队列索引
 */
const playAt = async (index: number): Promise<void> => {
  await player.playAtIndex(index);
  close();
};

/** 歌手名 */
const artistsOf = (artists: { name: string }[] | undefined): string =>
  artists?.map((artist) => artist.name).join(" / ") ?? "";
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-transform duration-300 ease-[cubic-bezier(0.65,0,0.35,1)]"
      leave-active-class="transition-transform duration-250 ease-[cubic-bezier(0.65,0,0.35,1)]"
      enter-from-class="translate-y-full"
      leave-to-class="translate-y-full"
    >
      <div v-if="visible" class="fixed inset-0 z-210 flex flex-col justify-end" @click.self="close">
        <div
          class="flex max-h-[70vh] flex-col rounded-t-2xl bg-surface-panel"
          style="padding-bottom: env(safe-area-inset-bottom)"
        >
          <header class="flex shrink-0 items-center gap-2 px-4 pb-2 pt-3">
            <span class="text-base font-semibold text-on-surface">
              {{ t("mobile.queue.title") }}
            </span>
            <span class="text-xs tabular-nums text-on-surface-variant/50">{{ items.length }}</span>
            <span class="flex-1" />
            <SButton variant="tertiary" circle :size="32" :icon-size="18" @click="close">
              <template #icon><IconMaterialSymbolsKeyboardArrowDownRounded /></template>
            </SButton>
          </header>
          <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-2">
            <button
              v-for="(track, index) in items"
              :key="`${track.source}-${track.id}-${index}`"
              type="button"
              class="flex w-full items-center gap-3 rounded-lg border-none bg-transparent px-2 py-2 text-left transition-colors active:bg-on-surface/8"
              :class="status.playIndex === index ? 'text-primary' : 'text-on-surface'"
              @click="playAt(index)"
            >
              <span
                class="w-5 shrink-0 text-center text-xs tabular-nums text-on-surface-variant/40"
              >
                {{ index + 1 }}
              </span>
              <div class="size-10 shrink-0 overflow-hidden rounded-md">
                <SImg :src="track.cover" :alt="track.title" class="size-full" />
              </div>
              <div class="min-w-0 flex-1">
                <div class="truncate text-[13px]">{{ track.title }}</div>
                <div class="truncate text-[11px] text-on-surface-variant/60">
                  {{ artistsOf(track.artists) }}
                </div>
              </div>
              <span
                v-if="status.playIndex === index && status.isPlaying"
                class="shrink-0 text-[10px] text-primary"
              >
                {{ t("mobile.queue.playing") }}
              </span>
            </button>
            <p
              v-if="items.length === 0"
              class="py-10 text-center text-sm text-on-surface-variant/50"
            >
              {{ t("mobile.queue.empty") }}
            </p>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
