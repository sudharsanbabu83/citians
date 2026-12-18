const { withAndroidManifest, withMainApplication, withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

module.exports = function withCitiansFocus(config) {
  const nativeEnabled = process.env.CITIANS_FOCUS_NATIVE === 'true';
  config = withAndroidManifest(config, config => {
    const manifest = config.modResults.manifest;
    const launcherQuery = intent => intent.action?.some(item => item.$['android:name'] === 'android.intent.action.MAIN')
      && intent.category?.some(item => item.$['android:name'] === 'android.intent.category.LAUNCHER');
    const previousFocus = (manifest.application[0].service || []).some(service =>
      service.$['android:name'] === 'com.campusflow.focus.FocusService')
      || (manifest.queries || []).some(group => group.intent?.some(launcherQuery));
    manifest.queries = (manifest.queries || []).map(group => ({
      ...group, ...(group.intent ? { intent: group.intent.filter(intent => !launcherQuery(intent)) } : {}),
    })).filter(group => !group.intent || group.intent.length > 0);
    if (previousFocus) manifest['uses-permission'] = (manifest['uses-permission'] || []).filter(permission =>
      !['android.permission.RECEIVE_BOOT_COMPLETED', 'android.permission.SCHEDULE_EXACT_ALARM'].includes(permission.$['android:name']));
    manifest.application[0].$['android:fullBackupContent'] = '@xml/citians_focus_backup';
    manifest.application[0].$['android:dataExtractionRules'] = '@xml/citians_focus_extraction';
    manifest.application[0].service = (manifest.application[0].service || []).filter(service =>
      !['com.campusflow.focus.FocusService', '.FocusBlockerService', 'com.campusflow.app.FocusBlockerService'].includes(service.$['android:name']));
    manifest.application[0].receiver = (manifest.application[0].receiver || []).filter(receiver =>
      receiver.$['android:name'] !== 'com.campusflow.focus.FocusBoundary');
    if (!nativeEnabled) return config;
    manifest['uses-permission'] = [...(manifest['uses-permission'] || []), ...['RECEIVE_BOOT_COMPLETED', 'SCHEDULE_EXACT_ALARM'].map(name => ({ $: { 'android:name': 'android.permission.' + name } }))];
    manifest.application[0].receiver.push({
      $: { 'android:name': 'com.campusflow.focus.FocusBoundary', 'android:exported': 'false' },
      'intent-filter': [{ action: ['android.intent.action.BOOT_COMPLETED', 'android.intent.action.TIME_SET', 'android.intent.action.TIMEZONE_CHANGED', 'android.intent.action.MY_PACKAGE_REPLACED', 'android.app.action.SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED'].map(name => ({ $: { 'android:name': name } })) }],
    });
    manifest.queries = [...(manifest.queries || []), { intent: [{
      action: [{ $: { 'android:name': 'android.intent.action.MAIN' } }],
      category: [{ $: { 'android:name': 'android.intent.category.LAUNCHER' } }],
    }] }];
    manifest.application[0].service = [...(manifest.application[0].service || []), {
      $: { 'android:name': 'com.campusflow.focus.FocusService', 'android:permission': 'android.permission.BIND_ACCESSIBILITY_SERVICE', 'android:exported': 'true', 'android:label': 'Citians Focus Blocker' },
      'intent-filter': [{ action: [{ $: { 'android:name': 'android.accessibilityservice.AccessibilityService' } }] }],
      'meta-data': [{ $: { 'android:name': 'android.accessibilityservice', 'android:resource': '@xml/citians_focus_accessibility' } }],
    }];
    return config;
  });
  config = withMainApplication(config, config => {
    const marker = 'PackageList(this).packages.apply {';
    config.modResults.contents = config.modResults.contents.replace(/\s*add\(com\.campusflow\.focus\.FocusPackage\(\)\)/g, '');
    config.modResults.contents = config.modResults.contents.replace(/\s*add\(FocusBlockerPackage\(\)\)/g, '');
    if (!nativeEnabled) return config;
    if (!config.modResults.contents.includes(marker)) throw Error('Focus package insertion point missing.');
    config.modResults.contents = config.modResults.contents.replace(marker, marker + '\n              add(com.campusflow.focus.FocusPackage())');
    return config;
  });
  return withDangerousMod(config, ['android', async config => {
    const root = config.modRequest.platformProjectRoot;
    const xml = path.join(root, 'app/src/main/res/xml');
    fs.mkdirSync(xml, { recursive: true });
    fs.writeFileSync(path.join(xml, 'citians_focus_backup.xml'), '<full-backup-content><exclude domain="sharedpref" path="citians_focus_private.xml"/><exclude domain="file" path="CitiansFocus/"/></full-backup-content>');
    fs.writeFileSync(path.join(xml, 'citians_focus_extraction.xml'), '<data-extraction-rules><cloud-backup><exclude domain="sharedpref" path="citians_focus_private.xml"/><exclude domain="file" path="CitiansFocus/"/></cloud-backup><device-transfer><exclude domain="sharedpref" path="citians_focus_private.xml"/><exclude domain="file" path="CitiansFocus/"/></device-transfer></data-extraction-rules>');
    if (!nativeEnabled) {
      for (const file of ['app/src/main/java/com/campusflow/focus/FocusPackage.kt', 'app/src/main/java/com/campusflow/focus/BlockRules.kt', 'app/src/main/res/xml/citians_focus_accessibility.xml', 'app/src/main/res/values/citians_focus.xml']) {
        const ownedFile = path.resolve(root, file);
        if (!ownedFile.startsWith(path.resolve(root) + path.sep)) throw Error('Invalid Focus output path');
        if (fs.existsSync(ownedFile)) fs.unlinkSync(ownedFile);
      }
      return config;
    }
    const source = path.join(root, 'app/src/main/java/com/campusflow/focus');
    fs.mkdirSync(source, { recursive: true });
    fs.copyFileSync(path.join(__dirname, 'focus/FocusPackage.kt'), path.join(source, 'FocusPackage.kt'));
    fs.copyFileSync(path.join(__dirname, 'focus/BlockRules.kt'), path.join(source, 'BlockRules.kt'));
    fs.writeFileSync(path.join(xml, 'citians_focus_accessibility.xml'), `<accessibility-service xmlns:android="http://schemas.android.com/apk/res/android"
      android:description="@string/citians_focus_disclosure"
      android:accessibilityEventTypes="typeWindowStateChanged"
      android:accessibilityFeedbackType="feedbackGeneric" android:notificationTimeout="150"
      android:canRetrieveWindowContent="false" android:isAccessibilityTool="false" />`);
    const values = path.join(root, 'app/src/main/res/values/citians_focus.xml');
    fs.writeFileSync(values, '<resources><string name="citians_focus_disclosure">Citians detects selected app openings and covers those apps during the block periods you choose. App names and schedules stay on your phone. Screen content, messages and passwords are not read. You can disable this service in Settings.</string></resources>');
    return config;
  }]);
};
