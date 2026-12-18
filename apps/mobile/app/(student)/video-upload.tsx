import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { router } from 'expo-router';
import { deleteObject, getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ButterflyLoader } from '@/src/components/ButterflyLoader';
import type { DocumentPickerAsset } from 'expo-document-picker';

import { storage } from '@/src/config/firebase';
import { useTheme } from '@/src/hooks/useTheme';
import { useThemedStyles } from '@/src/hooks/useThemedStyles';
import type { AppTheme } from '@/src/lib/themeStore';
import { useAuthStore } from '@/src/lib/authStore';
import { publishVideoPost } from '@/src/lib/videoFeed';
import { readVideoMetadata } from '@/src/lib/videoDimensions';
import { borderRadius, spacing } from '@/src/theme';

const MAX_VIDEO_BYTES = 100 * 1024 * 1024;

export default function StudentVideoUploadScreen() {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const user = useAuthStore((state) => state.user);
  const profile = useAuthStore((state) => state.profile);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [video, setVideo] = useState<DocumentPickerAsset | null>(null);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);

  const chooseVideo = async () => {
    const result = await DocumentPicker.getDocumentAsync({ type: 'video/*', copyToCacheDirectory: true, multiple: false });
    if (result.canceled || !result.assets?.[0]) return;
    const asset = result.assets[0];
    if (asset.size && asset.size > MAX_VIDEO_BYTES) {
      Alert.alert('Video is too large', 'Choose a video smaller than 100 MB.');
      return;
    }
    setVideo(asset);
  };

  const publish = async () => {
    if (!user || !profile || !video || !title.trim()) return;
    setUploading(true);
    setProgress(0);
    let uploadedRef: ReturnType<typeof ref> | null = null;
    try {
      const extension = video.name.split('.').pop()?.toLowerCase() || 'mp4';
      if (!['mp4', 'mov', 'webm', 'm4v'].includes(extension)) throw new Error('Choose an MP4, MOV, or WebM video.');
      const mimeType = video.mimeType?.startsWith('video/') ? video.mimeType : extension === 'mov' ? 'video/quicktime' : extension === 'webm' ? 'video/webm' : 'video/mp4';
      const safeName = video.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = `campusVideos/${user.uid}/${Date.now()}-${safeName}`;
      uploadedRef = ref(storage, path);
      const blob = await (await fetch(video.uri)).blob();
      if (!blob.size || blob.size > MAX_VIDEO_BYTES) throw new Error('Choose a video smaller than 100 MB.');
      const metadata = await readVideoMetadata(video.uri);

      const task = uploadBytesResumable(uploadedRef, blob, { contentType: mimeType });
      const videoUrl = await new Promise<string>((resolve, reject) => {
        task.on('state_changed', (snapshot) => {
          setProgress(Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100));
        }, reject, async () => {
          try { resolve(await getDownloadURL(task.snapshot.ref)); } catch (error) { reject(error); }
        });
      });

      await publishVideoPost({
        title: title.trim(),
        caption: caption.trim(),
        videoUrl,
        storagePath: path,
        creatorId: user.uid,
        creatorName: profile.name,
        ...metadata,
      });
      Alert.alert('Video published', 'Your video is now in the campus feed.');
      router.replace('/(student)/(tabs)/videos');
    } catch (error) {
      if (uploadedRef) await deleteObject(uploadedRef).catch(() => undefined);
      Alert.alert('Upload failed', error instanceof Error ? error.message : 'Check your connection and try again.');
    } finally {
      setUploading(false);
    }
  };

  return <ScrollView style={styles.container} contentContainerStyle={styles.content}>
    <View style={styles.headingRow}>
      <View style={{ flex: 1 }}>
        <Text style={styles.eyebrow}>CITIANS · CAMPUS</Text>
        <Text style={styles.title}>Share a video</Text>
        <Text style={styles.subtitle}>Upload a clip for students across campus to watch.</Text>
      </View>
      <Ionicons name="videocam-outline" size={30} color={colors.primary} />
    </View>

    <View style={styles.card}>
      <Text style={styles.sectionTitle}>Video details</Text>
      <TextInput value={title} onChangeText={setTitle} placeholder="Give your video a title" maxLength={120} style={styles.input} editable={!uploading} />
      <TextInput value={caption} onChangeText={setCaption} placeholder="Add a caption (optional)" maxLength={1200} multiline style={[styles.input, styles.captionInput]} editable={!uploading} />
      <Pressable onPress={() => void chooseVideo()} disabled={uploading} style={styles.pickButton}>
        <Ionicons name="cloud-upload-outline" size={20} color={colors.primary} />
        <Text style={styles.pickText} numberOfLines={2}>{video?.name ?? 'Choose a video (up to 100 MB)'}</Text>
      </Pressable>
      {uploading ? <View style={styles.progressWrap}>
        <View style={[styles.progressBar, { width: `${progress}%` }]} />
        <Text style={styles.progressText}>{progress < 100 ? `Uploading ${progress}%` : 'Publishing video…'}</Text>
      </View> : null}
      <Pressable onPress={() => void publish()} disabled={uploading || !video || !title.trim()} style={[styles.publishButton, (uploading || !video || !title.trim()) && styles.disabled]}>
        {uploading ? <ButterflyLoader color={colors.white} /> : <Text style={styles.publishText}>Publish video</Text>}
      </Pressable>
      <Text style={styles.note}>MP4, MOV, or WebM · Maximum 100 MB. Published videos are visible in the student feed.</Text>
    </View>
  </ScrollView>;
}

const createStyles = (t: AppTheme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: t.colors.background },
  content: { padding: spacing.md, gap: spacing.md },
  headingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  eyebrow: { color: t.colors.primary, fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  title: { ...t.typography.heading, marginTop: 4 },
  subtitle: { ...t.typography.caption, marginTop: 4 },
  card: { backgroundColor: t.colors.surface, borderWidth: 1, borderColor: t.colors.border, borderRadius: borderRadius.md, padding: spacing.md, gap: spacing.sm },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: t.colors.text },
  input: { borderWidth: 1, borderColor: t.colors.border, borderRadius: borderRadius.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, color: t.colors.text, minHeight: 46 },
  captionInput: { minHeight: 88, textAlignVertical: 'top' },
  pickButton: { minHeight: 52, borderStyle: 'dashed', borderWidth: 1, borderColor: t.colors.primary, borderRadius: borderRadius.sm, paddingHorizontal: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  pickText: { flex: 1, color: t.colors.text, fontSize: 13 },
  progressWrap: { height: 30, justifyContent: 'center', backgroundColor: t.colors.accentBg, borderRadius: borderRadius.sm, overflow: 'hidden' },
  progressBar: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: t.colors.primaryLight },
  progressText: { textAlign: 'center', fontSize: 12, color: t.colors.text, fontWeight: '600' },
  publishButton: { backgroundColor: t.colors.primary, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: borderRadius.sm },
  publishText: { color: t.colors.white, fontWeight: '700' },
  disabled: { opacity: 0.5 },
  note: { fontSize: 11, color: t.colors.textMuted, lineHeight: 16 },
});
