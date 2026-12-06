import { createApp } from 'vue';
import { fixResizeObserver, setupAppVersionNotification, setupAssets, setupDayjs, setupLoading } from './plugins';
import { setupDirectives } from './directives';
import { setupStore } from './store';
import { setupRouter } from './router';
import App from './App.vue';
import GlobalLoading from './components/common/GlobalLoading.vue';

async function bootstrapApp() {
  // import assets: js、css
  setupAssets();

  // app loading
  setupLoading();

  setupDayjs();

  const app = createApp(App);

  // store plugin: pinia
  setupStore(app);

  // vue custom directives
  setupDirectives(app);

  // vue router
  await setupRouter(app);

  app.mount('#app');

  setupAppVersionNotification();

  createApp(GlobalLoading).mount('#globalLoading');
}

bootstrapApp();
fixResizeObserver();
