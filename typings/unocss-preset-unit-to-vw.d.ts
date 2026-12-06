declare module 'unocss-preset-unit-to-vw' {
  interface Options {
    baseFontSize?: number;
    baseWidth?: number;
    baseHeight?: number;
    unitPrecision?: number;
    units?: ('rem' | 'px' | 'pw' | 'ph')[];
  }

  export default function presetUnitToVw(options?: Options): import('@unocss/vite').Preset;
}
