<script setup lang="ts">
import { useStatusStore } from "@/stores/status";
import { useMediaStore } from "@/stores/media";
import MobileTopBar from "./MobileTopBar.vue";
import MobileMiniPlayer from "./MobileMiniPlayer.vue";
import MobileTabBar from "./MobileTabBar.vue";
import MobilePlayer from "./MobilePlayer.vue";
import MobileQueueSheet from "./MobileQueueSheet.vue";

const status = useStatusStore();
const media = useMediaStore();
const route = useRoute();

/** 底部固定区域高度：底栏 + 播放操作栏 */
const bottomInset = computed(() => {
  const tabBar = 56;
  const playerBar = media.track && !status.isPlayerExpanded ? 60 : 0;
  return `${tabBar + playerBar}px`;
});

/** 受控缓存的移动端一级页面 */
const cachedViews = ["Home", "MobilePlaylists", "MobileProfile"];
</script>

<template>
  <div class="flex h-full flex-col overflow-hidden bg-app text-on-surface">
    <MobileTopBar />
    <main
      class="relative min-h-0 flex-1 overflow-hidden"
      :style="{ paddingBottom: `calc(${bottomInset} + env(safe-area-inset-bottom))` }"
    >
      <RouterView v-slot="{ Component }">
        <KeepAlive :max="3" :include="cachedViews">
          <component :is="Component" :key="route.path" />
        </KeepAlive>
      </RouterView>
    </main>
    <MobileMiniPlayer />
    <MobileTabBar />
    <MobilePlayer />
    <MobileQueueSheet />
  </div>
</template>
