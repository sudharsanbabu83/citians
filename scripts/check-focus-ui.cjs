// Browser-only component verification. The fixture identity, router and audio are test adapters.
const fs = require('fs');
const path = require('path');
const { build } = require('esbuild');
const { chromium } = require(process.env.FOCUS_PLAYWRIGHT || 'playwright-core');
const root = path.resolve('apps/mobile');
const fixtures = {
  'expo-router': `export const Stack={Screen:()=>null};export const router={push(){},replace(){},canGoBack:()=>true,back:()=>{window.returned=true}};export const useLocalSearchParams=()=>({resource:'/(student)/algomaster/two-pointers'});`,
  'expo-audio': 'export const useAudioPlayer=()=>({play(){},pause(){}});',
  'expo-file-system/legacy': 'export const documentDirectory=null;export const getInfoAsync=async()=>({exists:false});export const readAsStringAsync=async()=>null;export const makeDirectoryAsync=async()=>{};export const writeAsStringAsync=async()=>{};export const moveAsync=async()=>{};export const deleteAsync=async()=>{};',
  'expo-notifications': 'export default {};',
  '@react-navigation/native': 'export const useIsFocused=()=>true;',
  '@/src/config/firebase': 'export const db={};export const functions={};',
  '@/src/lib/authStore': 'export const useAuthStore=selector=>selector({user:{uid:"focus-ui-fixture"}});',
  '@/src/hooks/useTheme': 'export const useTheme=()=>({colors:{}});',
};
(async () => {
  const result = await build({ stdin: {
    contents: `import React from 'react';import{createRoot}from'react-dom/client';import Focus from './src/features/focus/FocusScreen';import{useFocus}from'./src/features/focus/store';window.focusState=useFocus;createRoot(document.getElementById('root')).render(<Focus/>);`,
    resolveDir: root, loader: 'tsx',
  }, bundle: true, write: false, jsx: 'automatic', resolveExtensions: ['.web.tsx', '.web.ts', '.web.js', '.tsx', '.ts', '.js', '.json'], loader: { '.wav': 'dataurl' },
  define: { __DEV__: 'true', 'process.env': '{}', 'process.env.NODE_ENV': '"development"', 'process.env.EXPO_PUBLIC_CITIANS_FOCUS': '"true"', 'process.env.EXPO_PUBLIC_FOCUS_BLOCKING': '"false"', 'import.meta.env': '{}' },
  alias: { 'react-native': 'react-native-web', 'react-native-svg': require.resolve('react-native-svg/lib/module/ReactNativeSVG.web') },
  plugins: [{ name: 'focus-test-adapters', setup(b) {
    b.onResolve({ filter: /.*/ }, args => {
      if (fixtures[args.path]) return { path: args.path, namespace: 'fixture' };
      if (args.path.startsWith('@/')) return { path: path.join(root, args.path.slice(2)) + (fs.existsSync(path.join(root, args.path.slice(2)) + '.tsx') ? '.tsx' : '.ts') };
    });
    b.onLoad({ filter: /.*/, namespace: 'fixture' }, args => ({ contents: fixtures[args.path], loader: 'js' }));
  } }] });
  const browser = await chromium.launch({ executablePath: process.env.FOCUS_CHROMIUM, headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
    const errors = [];
    page.on('pageerror', error => { errors.push(error.message); console.error(error.message); });
    await page.route('http://focus.test/', route => route.fulfill({ body: '<html><body style="margin:0"><div id="root"></div></body></html>', contentType: 'text/html' }));
    await page.goto('http://focus.test/');
    await page.addScriptTag({ content: result.outputFiles[0].text });
    await page.getByRole('button', { name: 'Use timer only', exact: true }).click();
    await page.getByRole('button', { name: 'Pause', exact: true }).click();
    await page.getByRole('button', { name: 'Resume', exact: true }).waitFor();
    const paused = await page.evaluate(() => window.focusState.getState().accounts['focus-ui-fixture'].active.remaining);
    await page.waitForTimeout(1200);
    const same = await page.evaluate(() => window.focusState.getState().accounts['focus-ui-fixture'].active.remaining);
    if (paused !== same) throw Error('Paused timer changed');
    await page.getByRole('button', { name: 'Resume', exact: true }).click();
    await page.getByRole('button', { name: 'End session', exact: true }).click();
    await page.getByRole('button', { name: 'Done', exact: true }).click();
    await page.getByRole('button', { name: 'Plan', exact: true }).click();
    await page.getByRole('button', { name: 'Save routine', exact: true }).click();
    await page.getByRole('button', { name: 'Skip next', exact: true }).waitFor();
    fs.mkdirSync('.expo/focus-evidence', { recursive: true });
    await page.screenshot({ path: '.expo/focus-evidence/plan-small-phone.png', fullPage: true });
    await page.getByRole('button', { name: 'Today', exact: true }).click();
    await page.screenshot({ path: '.expo/focus-evidence/summary-small-phone.png', fullPage: true });
    await page.setViewportSize({ width: 1040, height: 800 });
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    await page.screenshot({ path: '.expo/focus-evidence/summary-dark-desktop.png', fullPage: true });
    if (errors.length) throw Error(errors.join('\n'));
    console.log('Focus component verified: start, pause freezes, resume, end, explicit outcome, routine save, small and large layouts. No browser runtime errors.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
