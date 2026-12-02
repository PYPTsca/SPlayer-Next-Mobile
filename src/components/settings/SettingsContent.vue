<script setup lang="ts">
import { settingsSchema } from "@/settings/schema";
import { useSettingsDialog } from "@/settings/useSettingsDialog";
import { useSettingsStore } from "@/stores/settings";
import { openExternal } from "@/utils/url";
import { REPO_URL, REPO_NAME, APP_VERSION, IS_APPX } from "@/utils/config";

const { initialCategory, initialHighlight, initialParentKeys, rememberCategory } =
  useSettingsDialog();

// 同步后端配置
useSettingsStore().syncSystem();
const { t } = useI18n();

const activeId = ref(initialCategory.value);
const highlightKey = ref(initialHighlight.value);
const scrollRef = ref<HTMLElement>();
const isSearchActive = ref(false);
const isDetailPage = ref(false);

const activeCategory = computed(() => settingsSchema.find((c) => c.id === activeId.value));

/** 计算每个 section 的全局起始索引 */
const sectionStartIndices = computed(() => {
  const indices: number[] = [];
  let idx = 0;
  for (const sec of activeCategory.value?.sections ?? []) {
    indices.push(idx);
    idx += 1 + sec.items.length;
  }
  return indices;
});

const onCategorySelect = (id: string) => {
  activeId.value = id;
  highlightKey.value = undefined;
  isDetailPage.value = true;
  rememberCategory(id);
  nextTick(() => scrollRef.value?.scrollTo({ top: 0 }));
};

const onBack = () => {
  isDetailPage.value = false;
  highlightKey.value = undefined;
};

/**
 * 定位设置项，子项收起时定位最近的父项
 * @param categoryId - 设置分类
 * @param itemKey - 设置项键名
 * @param parentKeys - 从外到内的父项键名
 */
const onSearchSelect = (categoryId: string, itemKey: string, parentKeys: string[] = []) => {
  highlightKey.value = itemKey;
  isDetailPage.value = true;
  if (activeId.value !== categoryId) {
    activeId.value = categoryId;
  }
  nextTick(() => {
    setTimeout(() => {
      const el = [itemKey, ...parentKeys.toReversed()]
        .map((key) => document.getElementById(`setting-${key}`))
        .find((element) => element !== null);
      if (el) highlightKey.value = el.id.slice("setting-".length);
      el?.scrollIntoView({ block: "center", behavior: "smooth" });
      setTimeout(() => {
        highlightKey.value = undefined;
      }, 2500);
    }, 100);
  });
};

onMounted(() => {
  if (initialHighlight.value) {
    onSearchSelect(initialCategory.value, initialHighlight.value, initialParentKeys.value);
  }
});
</script>

<template>
  <div class="h-full overflow-hidden bg-surface">
    <Transition name="fade" mode="out-in">
      <!-- 一级页面：设置分类 -->
      <div v-if="!isDetailPage" key="categories" class="h-full flex flex-col bg-surface-panel p-5">
        <h2 class="text-2xl font-bold mb-1 px-1">{{ t("settings.title") }}</h2>
        <p class="text-sm text-on-surface-variant/80 mb-5 px-1">
          {{ t("settings.subtitle") }}
        </p>

        <SettingsSearch
          class="mb-4"
          @select="onSearchSelect"
          @active-change="isSearchActive = $event"
        />

        <div
          v-show="!isSearchActive"
          class="flex-1 min-h-0 overflow-y-auto [scrollbar-gutter:stable] -mr-5 pr-5"
        >
          <SettingsMenu
            :categories="settingsSchema"
            :active-id="activeId"
            @select="onCategorySelect"
          />
        </div>

        <div class="shrink-0 mt-auto pt-4 px-1 flex items-center gap-1">
          <SButton variant="text" size="tiny" @click="openExternal(REPO_URL)">
            <template #icon><IconLucideGithub /></template>
            {{ REPO_NAME }}
          </SButton>
          <STag size="tiny">v{{ APP_VERSION }}</STag>
          <STag v-if="IS_APPX" size="tiny">{{ t("settings.storeVersion") }}</STag>
        </div>
      </div>

      <!-- 二级页面：分类正文 -->
      <div
        v-else
        key="detail"
        class="h-full overflow-y-auto [scrollbar-gutter:stable] px-6 py-5 sm:px-8"
      >
        <div class="mb-5 flex items-center gap-3">
          <SButton variant="text" size="small" :aria-label="t('common.back')" @click="onBack">
            <template #icon><IconLucideArrowLeft /></template>
          </SButton>
          <h2 v-if="activeCategory" class="text-xl font-bold">
            {{ t(`settings.group.${activeCategory.id}`) }}
          </h2>
        </div>
        <div ref="scrollRef">
          <div v-if="activeCategory" :key="activeCategory.id" class="animate-fade-in">
            <component
              :is="activeCategory.component"
              v-if="activeCategory.component"
              :highlight-key="highlightKey"
            />
            <template v-else>
              <SettingsSection
                v-for="(sec, si) in activeCategory.sections"
                :key="sec.id"
                :section="sec"
                :highlight-key="highlightKey"
                :start-index="sectionStartIndices[si] ?? 0"
              />
            </template>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>
