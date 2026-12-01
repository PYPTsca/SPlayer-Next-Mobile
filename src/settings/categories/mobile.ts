import type { SettingCategory } from "@/types/settings-schema";
import IconLucideSmartphone from "~icons/lucide/smartphone";
import MobileSettings from "@/components/settings/custom/MobileSettings.vue";

/** 移动端专属设置，界面随窗口比例自动切换时生效 */
const mobileCategory: SettingCategory = {
  id: "mobile",
  icon: IconLucideSmartphone,
  component: MobileSettings,
  sections: [],
};

export default mobileCategory;
