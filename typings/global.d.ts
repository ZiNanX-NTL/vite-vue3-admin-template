/** 由构建配置注入，与入口 HTML 的 buildTime 标记一致。 */
declare const PROJECT_BUILD_TIME: string;

interface Window {
  $loadingBar?: import('naive-ui').LoadingBarProviderInst;
  $dialog?: import('naive-ui').DialogProviderInst;
  $message?: import('naive-ui').MessageProviderInst;
  $notification?: import('naive-ui').NotificationProviderInst;
}

/** 通用类型 */
declare namespace Common {
  /** 策略模式 [状态, 为true时执行的回调函数] */
  type StrategyAction = [boolean, () => void];

  /** 选项数据 */
  interface OptionWithKey<K> {
    value: K;
    label: string;
  }
}
