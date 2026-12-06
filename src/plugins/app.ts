import { h } from 'vue';
import { NButton } from 'naive-ui';
import type { NotificationReactive } from 'naive-ui';

const UPDATE_CHECK_INTERVAL = 3 * 60 * 1000;
let versionNotificationInitialized = false;

/** 在应用挂载、通知服务可用后调用。 */
export function setupAppVersionNotification() {
  const canAutoUpdateApp = import.meta.env.VITE_AUTOMATICALLY_DETECT_UPDATE === 'Y' && import.meta.env.PROD;
  if (!canAutoUpdateApp || versionNotificationInitialized) return;
  versionNotificationInitialized = true;

  let checking = false;
  let remindAfter = 0;
  let notification: NotificationReactive | undefined;

  const dismiss = () => {
    remindAfter = Date.now() + UPDATE_CHECK_INTERVAL;
    notification = undefined;
  };

  const checkForUpdates = async () => {
    if (checking || notification || document.visibilityState !== 'visible') return;
    if (Date.now() < remindAfter || !window.$notification) return;

    checking = true;
    try {
      const buildTime = await getHtmlBuildTime();
      if (document.visibilityState !== 'visible' || !buildTime || buildTime === PROJECT_BUILD_TIME) {
        return;
      }

      notification = window.$notification?.create({
        title: '发现新版本',
        content: '系统已更新，请保存当前工作后刷新页面。',
        duration: 0,
        action: () =>
          h('div', { style: { display: 'flex', justifyContent: 'flex-end', gap: '12px' } }, [
            h(
              NButton,
              {
                onClick() {
                  notification?.destroy();
                  dismiss();
                }
              },
              () => '稍后'
            ),
            h(NButton, { type: 'primary', onClick: () => window.location.reload() }, () => '立即刷新')
          ]),
        onClose: dismiss
      });
    } finally {
      checking = false;
    }
  };

  let updateInterval: ReturnType<typeof setInterval> | undefined;
  const startUpdateInterval = () => {
    if (updateInterval) clearInterval(updateInterval);
    updateInterval = setInterval(checkForUpdates, UPDATE_CHECK_INTERVAL);
  };
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      void checkForUpdates();
      startUpdateInterval();
    }
  });
  startUpdateInterval();
}

async function getHtmlBuildTime(): Promise<string | null> {
  const baseUrl = import.meta.env.VITE_BASE_URL || '/';

  try {
    const response = await fetch(`${baseUrl}index.html?time=${Date.now()}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000)
    });
    if (!response.ok) return null;

    const html = await response.text();
    const match = html.match(/<meta name="buildTime" content="(.*)">/);
    return match?.[1] || null;
  } catch {
    // 离线、超时或入口不可用时静默等待下次检查。
    return null;
  }
}
