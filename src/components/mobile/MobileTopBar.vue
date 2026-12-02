<script setup lang="ts">
const router = useRouter();
const route = useRoute();
const { t } = useI18n();
const recognitionOpen = ref(false);

/** 手机界面的一级页面，不显示返回按钮 */
const TAB_ROOTS = new Set<string>(["/", "/m/playlists", "/m/profile"]);

const keyword = ref("");

/** 是否显示返回按钮 */
const showBack = computed(() => !TAB_ROOTS.has(route.path));

/** 搜索页回显关键词 */
watch(
  () => route.query.q,
  (value) => {
    if (route.name === "search" && typeof value === "string") keyword.value = value;
  },
  { immediate: true },
);

/**
 * 提交搜索并跳转结果页
 * @param value - 搜索关键词
 */
const submit = (value?: string): void => {
  const word = (value ?? keyword.value).trim();
  if (!word) return;
  void router.push({ name: "search", query: { q: word } });
};
</script>

<template>
  <header
    class="shrink-0 flex items-center gap-2 px-3 pb-2 app-drag-region"
    style="padding-top: calc(0.5rem + env(safe-area-inset-top))"
  >
    <SButton
      v-if="showBack"
      class="app-no-drag shrink-0"
      variant="tertiary"
      circle
      :size="40"
      :icon-size="20"
      :aria-label="t('mobile.top.back')"
      @click="router.back()"
    >
      <template #icon><IconLucideChevronLeft /></template>
    </SButton>
    <div
      class="app-no-drag flex h-10 flex-1 items-center gap-2 rounded-full bg-on-surface/8 px-3.5 transition-colors duration-200 focus-within:bg-on-surface/12"
    >
      <IconLucideSearch class="size-4 shrink-0 text-on-surface-variant/60" />
      <input
        v-model="keyword"
        class="min-w-0 flex-1 border-none bg-transparent text-sm text-on-surface placeholder:text-on-surface-variant/50"
        :placeholder="t('mobile.top.searchPlaceholder')"
        enterkeyhint="search"
        @keyup.enter="submit()"
      />
      <button
        v-if="keyword"
        type="button"
        class="shrink-0 border-none bg-transparent text-on-surface-variant/60"
        @click="keyword = ''"
      >
        <IconLucideCircleX class="size-4" />
      </button>
    </div>
    <SButton
      class="app-no-drag shrink-0"
      variant="tertiary"
      circle
      :size="40"
      :icon-size="20"
      @click="recognitionOpen = true"
    >
      <template #icon><IconLucideAudioWaveform /></template>
    </SButton>
    <RecognitionDialog v-model:open="recognitionOpen" />
  </header>
</template>
