export const focusFlags = {
  enabled: process.env.EXPO_PUBLIC_CITIANS_FOCUS === 'true' ||
    (__DEV__ && process.env.EXPO_PUBLIC_CITIANS_FOCUS !== 'false'),
  blocking: process.env.EXPO_PUBLIC_FOCUS_BLOCKING === 'true',
  insights: process.env.EXPO_PUBLIC_FOCUS_INSIGHTS === 'true',
  social: process.env.EXPO_PUBLIC_FOCUS_SOCIAL === 'true',
};
