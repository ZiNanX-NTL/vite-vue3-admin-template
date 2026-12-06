import type { Plugin } from 'vite';
import { viteDefine } from '../config/define.ts';

export function setupHtmlPlugin(): Plugin {
  return {
    name: 'html-build-time',
    apply: 'build',
    transformIndexHtml() {
      return [
        {
          tag: 'meta',
          attrs: { name: 'buildTime', content: JSON.parse(viteDefine.PROJECT_BUILD_TIME) },
          injectTo: 'head'
        }
      ];
    }
  };
}
