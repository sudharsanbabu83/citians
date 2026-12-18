// Build the real Focus screen with an explicit browser-only native adapter.
// This verifies UI states, not Android enforcement.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const { build } = require('esbuild');
const root = path.resolve('apps/mobile');
const fixtures = {
  'expo-router': `export const Stack={Screen:()=>null};export const router={push(){},replace(){}};`,
  'react-native-safe-area-context': `export const useSafeAreaInsets=()=>({top:0,bottom:0,left:0,right:0});`,
  '@react-native-community/datetimepicker': 'export default ()=>null;',
  '@/src/lib/authStore': 'export const useAuthStore=selector=>selector({user:{uid:"blocker-ui-fixture"}});',
  './storage': 'export const focusStorage={getItem:async()=>null,setItem:async()=>{}};',
  './native': `
    let state={enabled:false,connected:false,exactAlarms:false,batteryOptimized:true,androidSdk:35,manufacturer:'Browser test adapter',rules:'[]',activeIds:[],activeUntil:0,nextBoundary:0};
    export const blockerNative={activateOwner:async()=>({...state}),status:async()=>({...state}),apps:async()=>[{id:'com.instagram.android',name:'Instagram'},{id:'com.google.android.youtube',name:'YouTube'}],
      openSettings:async kind=>{if(kind==='accessibility'){state.enabled=true;state.connected=true;}if(kind==='alarms')state.exactAlarms=true;},
      saveRules:async(uid,raw)=>{state.rules=raw;const rules=JSON.parse(raw);state.activeIds=rules.filter(r=>r.kind==='now'&&r.enabled).map(r=>r.id);state.activeUntil=Date.now()+120000;return {...state};},
      releaseAll:async()=>{state.rules='[]';state.activeIds=[];return {...state};},stopCurrent:async()=>{state.activeIds=[];return {...state};},launchApp:async()=>{}};`,
};
(async()=>{
  const result=await build({stdin:{contents:`import React from 'react';import{createRoot}from'react-dom/client';import Focus from './src/features/focus/FocusScreen';createRoot(document.getElementById('root')).render(<Focus/>);`,resolveDir:root,loader:'tsx'},
    bundle:true,write:false,jsx:'automatic',resolveExtensions:['.web.tsx','.web.ts','.web.js','.tsx','.ts','.js','.json'],loader:{'.ttf':'dataurl','.js':'jsx'},
    define:{__DEV__:'true','process.env':'{}','process.env.NODE_ENV':'"development"'},alias:{'react-native':'react-native-web'},plugins:[{name:'test-adapters',setup(b){
      b.onResolve({filter:/.*/},args=>{if(fixtures[args.path])return{path:args.path,namespace:'fixture'};if(args.path.startsWith('@/')){let base=path.join(root,args.path.slice(2));return{path:base+(fs.existsSync(base+'.tsx')?'.tsx':'.ts')};}});
      b.onLoad({filter:/.*/,namespace:'fixture'},args=>({contents:fixtures[args.path],loader:'js'}));
    }}]});
  const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html');res.end('<html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#0A100D"><div style="color:#fff;background:#5d2727;padding:8px;font:12px sans-serif">BROWSER TEST ADAPTER · Android blocking is simulated on this page only.</div><div id="root" style="height:calc(100vh - 30px)"></div><script>'+result.outputFiles[0].text.replaceAll('</script>','<\\/script>')+'</script></body></html>');});
  server.listen(8090,'127.0.0.1',()=>console.log('Blocker UI test adapter: http://127.0.0.1:8090'));
})().catch(e=>{console.error(e);process.exitCode=1});
