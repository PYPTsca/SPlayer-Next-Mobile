/** 手机布局：窗口为竖屏比例 */
const PORTRAIT_QUERY = "(max-aspect-ratio: 4/5)";
/** 手机布局：窗口宽度上限，避免超大竖屏显示器误判 */
const NARROW_QUERY = "(max-width: 1023.98px)";

/**
 * 手机布局判定
 *
 * 同时满足竖屏比例与宽度上限时进入手机界面，横向拉宽窗口自动回到桌面布局
 * @returns 当前是否应使用手机界面
 */
export const useMobileMode = () => {
  const portrait = useMediaQuery(PORTRAIT_QUERY);
  const narrow = useMediaQuery(NARROW_QUERY);
  const isMobile = computed(() => portrait.value && narrow.value);

  return { isMobile };
};
