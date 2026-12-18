import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Alert, AppState, FlatList, Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { ButterflyLoader } from '@/src/components/ButterflyLoader';
import { useIsFocused } from '@react-navigation/native';
import { useAuthStore } from '@/src/lib/authStore';
import { fetchVideoFeed, toggleVideoLike, toggleVideoSaved, type VideoPost } from '@/src/lib/videoFeed';
import { chooseVideoResizeMode, getVideoLayout, type VideoMetadata } from '@/src/lib/videoDimensions';

const INK = '#090A10';

// On web the snap targets are the video cards, independent of FlatList's virtualized wrappers.
const webFeedStyle = Platform.OS === 'web' ? {
  scrollSnapType: 'y mandatory', overscrollBehaviorY: 'contain',
} as ViewStyle : undefined;
const webPageStyle = Platform.OS === 'web' ? {
  scrollSnapAlign: 'start', scrollSnapStop: 'always',
} as ViewStyle : undefined;

export function CampusVideoFeed({ savedOnly = false }: { savedOnly?: boolean }) {
  const screenFocused = useIsFocused();
  const user = useAuthStore((state) => state.user);
  const [posts, setPosts] = useState<VideoPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [loadErrorDetail, setLoadErrorDetail] = useState('');
  const [height, setHeight] = useState(0);
  const [width, setWidth] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const toggleMute = useCallback(() => setMuted(current => !current), []);
  const list = useRef<FlatList<VideoPost>>(null);
  const hasFeed = !!user && !loading && posts.length > 0 && height > 0;
  useEffect(() => {
    if (Platform.OS !== 'web' || !hasFeed) return;
    const node = list.current?.getScrollableNode() as HTMLElement | undefined;
    if (!node) return;
    let lastWheel = -Infinity;
    let locked = false;
    let distance = 0;
    function onWheel(event: WheelEvent) {
      if (!node || event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      event.preventDefault();
      const now = performance.now();
      if (now - lastWheel > 180) {
        locked = false;
        distance = 0;
      }
      lastWheel = now;
      if (locked) return;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? height : 1;
      distance += event.deltaY * unit;
      if (Math.abs(distance) < 12) return;
      locked = true;
      const next = Math.round(node.scrollTop / height) + Math.sign(distance);
      node.scrollTo({ top: Math.max(0, Math.min(posts.length - 1, next)) * height, behavior: 'smooth' });
    }
    node.addEventListener('wheel', onWheel, { passive: false });
    return () => node.removeEventListener('wheel', onWheel);
  }, [hasFeed, height, posts.length]);
  const [pending, setPending] = useState<string | null>(null);
  const [appActive, setAppActive] = useState(() => AppState.currentState !== 'background' && AppState.currentState !== 'inactive');

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      setAppActive(state === 'active');
    });
    return () => subscription.remove();
  }, []);

  const load = useCallback(async (refresh = false) => {
    if (!user) { setPosts([]); setLoading(false); return; }
    if (refresh) setRefreshing(true); else setLoading(true);
    try { setPosts(await fetchVideoFeed(user.uid, savedOnly)); setLoadError(false); setLoadErrorDetail(''); }
    catch (error) {
      const code = (error as { code?: string }).code ?? '';
      console.error('[CampusVideoFeed] Failed to load feed', error);
      setPosts([]);
      setLoadError(true);
      setLoadErrorDetail(code.includes('failed-precondition')
        ? 'The video feed needs a Firestore index. Deploy the latest firestore.indexes.json.'
        : code.includes('permission-denied')
          ? 'Firebase denied access. Deploy the latest Firestore rules and check that your account is active.'
          : code || 'Check your Firebase connection and try again.');
    }
    finally { setLoading(false); setRefreshing(false); }
  }, [savedOnly, user]);

  useEffect(() => { void load(); }, [load]);
  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: Array<{ index: number | null; isViewable: boolean }> }) => {
    const current = viewableItems.find((item) => item.isViewable && item.index !== null);
    if (current?.index !== null && current?.index !== undefined) setActiveIndex(current.index);
  }).current;
  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 99 }).current;

  const toggleLike = async (post: VideoPost) => {
    if (!user || pending) return;
    setPending(post.id);
    try {
      const liked = await toggleVideoLike(post.id, user.uid);
      setPosts((current) => current.map((item) => item.id === post.id ? { ...item, liked, likeCount: Math.max(0, item.likeCount + (liked ? 1 : -1)) } : item));
    } catch { Alert.alert('Could not like video', 'Please try again.'); }
    finally { setPending(null); }
  };

  const toggleSave = async (post: VideoPost) => {
    if (!user || pending) return;
    setPending(post.id);
    try {
      const saved = await toggleVideoSaved(post.id, user.uid);
      if (savedOnly && !saved) setPosts((current) => current.filter((item) => item.id !== post.id));
      else setPosts((current) => current.map((item) => item.id === post.id ? { ...item, saved } : item));
    } catch { Alert.alert('Could not save video', 'Please try again.'); }
    finally { setPending(null); }
  };

  const currentPage = Math.min(activeIndex, posts.length - 1);
  const renderPost = ({ item, index }: { item: VideoPost; index: number }) => {
    if (!screenFocused || !appActive || Math.abs(index - currentPage) > 1) {
      return <View style={[styles.videoPage, { height }, webPageStyle]} />;
    }
    return <VideoCard key={item.id} post={item} width={width} height={height}
      muted={muted} onToggleMute={toggleMute}
      active={index === currentPage} busy={pending === item.id}
      onLike={() => void toggleLike(item)} onSave={() => void toggleSave(item)} />;
  };

  return <View style={styles.screen}>
    <View style={styles.topBar}>
      {savedOnly ? <Pressable onPress={() => router.back()} style={styles.topAction}><Ionicons name="arrow-back" size={22} color="white" /></Pressable> : <Pressable onPress={() => void load(true)} style={styles.topAction}><Ionicons name="refresh" size={20} color="white" /></Pressable>}
      <Text style={styles.topTitle}>{savedOnly ? 'Saved videos' : 'Campus videos'}</Text>
      {!savedOnly && user ? <View style={styles.topActions}>
        <Pressable onPress={() => router.push('/(student)/video-upload')} style={styles.topAction} accessibilityLabel="Upload a video"><Ionicons name="add-circle-outline" size={24} color="white" /></Pressable>
        <Pressable onPress={() => router.push('/(student)/saved-videos')} style={styles.topAction} accessibilityLabel="Saved videos"><Ionicons name="bookmark-outline" size={21} color="white" /></Pressable>
      </View> : <View style={styles.topAction} />}
    </View>
    <View style={styles.feedArea} onLayout={(event) => {
      const { width: measuredWidth, height: measuredHeight } = event.nativeEvent.layout;
      setWidth((current) => current === measuredWidth ? current : measuredWidth);
      setHeight((current) => current === measuredHeight ? current : measuredHeight);
    }}>
    {!user ? <View style={styles.empty}><Ionicons name="lock-closed-outline" size={32} color="white" /><Text style={styles.emptyTitle}>Sign in to watch</Text><Pressable onPress={() => router.push('/login')} style={styles.signIn}><Text style={styles.signInText}>Sign in</Text></Pressable></View>
      : loading ? <View style={styles.empty}><ButterflyLoader color="white" /><Text style={styles.emptyText}>Loading videos…</Text></View>
      : posts.length === 0 ? <View style={styles.empty}><Ionicons name={loadError ? 'cloud-offline-outline' : savedOnly ? 'bookmark-outline' : 'videocam-outline'} size={36} color="white" /><Text style={styles.emptyTitle}>{loadError ? 'Could not load videos' : savedOnly ? 'No saved videos yet' : 'No videos yet'}</Text><Text style={styles.emptyText}>{loadError ? loadErrorDetail || 'Check your connection and retry.' : savedOnly ? 'Tap the bookmark on a video to keep it here.' : 'Campus videos will show up here when they are published.'}</Text>{loadError ? <Pressable onPress={() => void load(true)} style={styles.signIn}><Text style={styles.signInText}>Try again</Text></Pressable> : null}</View>
      : height > 0 ? <FlatList
        ref={list} data={posts} keyExtractor={(item) => item.id} renderItem={renderPost}
        style={webFeedStyle} pagingEnabled={Platform.OS !== 'web'}
        snapToInterval={height} snapToAlignment="start" disableIntervalMomentum decelerationRate="fast"
        showsVerticalScrollIndicator={false} refreshing={refreshing} onRefresh={() => void load(true)}
        viewabilityConfig={viewabilityConfig} onViewableItemsChanged={onViewableItemsChanged}
        getItemLayout={(_, index) => ({ length: height, offset: height * index, index })}
        extraData={`${activeIndex}:${pending}:${muted}`} /> : null}
    </View>
  </View>;
}

function preloadWebVideo(surface: View | null) {
  const video = (surface as unknown as HTMLElement | null)?.querySelector('video');
  if (video) video.preload = 'auto';
}

function VideoCard({ post, width, height, active, muted, onToggleMute, busy, onLike, onSave }: { post: VideoPost; width: number; height: number; active: boolean; muted: boolean; onToggleMute: () => void; busy: boolean; onLike: () => void; onSave: () => void }) {
  const player = useVideoPlayer(post.videoUrl, (instance) => { instance.loop = true; instance.muted = true; });
  const [paused, setPaused] = useState(false);
  const [metadata, setMetadata] = useState<VideoMetadata>(() => ({ width: post.width, height: post.height, aspectRatio: post.aspectRatio, duration: post.duration }));

  useEffect(() => {
    setMetadata({ width: post.width, height: post.height, aspectRatio: post.aspectRatio, duration: post.duration });
    const applyTrack = (track: { size?: { width: number; height: number } } | null | undefined) => {
      const trackWidth = track?.size?.width;
      const trackHeight = track?.size?.height;
      if (Number.isFinite(trackWidth) && Number.isFinite(trackHeight) && trackWidth! > 0 && trackHeight! > 0) {
        setMetadata((current) => current.width === trackWidth && current.height === trackHeight
          ? current
          : { ...current, width: trackWidth, height: trackHeight, aspectRatio: trackWidth! / trackHeight! });
      }
    };
    applyTrack(player.videoTrack ?? player.availableVideoTracks[0]);
    const loadSubscription = player.addListener('sourceLoad', ({ availableVideoTracks }) => {
      applyTrack(availableVideoTracks.find((track) => track.size.width > 0 && track.size.height > 0));
    });
    const trackSubscription = player.addListener('videoTrackChange', ({ videoTrack }) => applyTrack(videoTrack));
    return () => { loadSubscription.remove(); trackSubscription.remove(); };
  }, [player, post.aspectRatio, post.height, post.id, post.width]);

  // Stop the outgoing clip before the incoming card's playback effect runs.
  useLayoutEffect(() => {
    if (active) return () => player.pause();
  }, [active, player]);

  useEffect(() => {
    player.muted = !active || muted;
  }, [active, muted, player]);

  useEffect(() => {
    if (active) { setPaused(false); player.play(); }
  }, [active, player]);

  const togglePlayback = () => {
    if (!active) return;
    if (paused) { player.play(); setPaused(false); }
    else { player.pause(); setPaused(true); }
  };

  const resizeMode = chooseVideoResizeMode(metadata, width, height);
  const videoLayout = getVideoLayout(metadata, width || 1, height || 1, resizeMode);

  return <View style={[styles.videoPage, { height }, webPageStyle]}>
    <View ref={Platform.OS === 'web' ? preloadWebVideo : undefined} pointerEvents="none" style={styles.videoSurface}>
      <VideoView player={player} playsInline style={{ width: videoLayout.displayWidth, height: videoLayout.displayHeight }} contentFit={videoLayout.resizeMode === 'cover' ? 'cover' : 'contain'} nativeControls={false} surfaceType="textureView" allowsFullscreen={false} />
    </View>
    <View pointerEvents="none" style={styles.topShade} />
    <View pointerEvents="none" style={styles.bottomShade} />
    <Pressable onPress={togglePlayback} style={styles.centerControl} accessibilityLabel={paused ? 'Play video' : 'Pause video'}>
      {paused ? <Ionicons name="play" size={34} color="white" /> : null}
    </Pressable>
    <View style={styles.videoTop}><View><Text style={styles.feedLabel}>CITIANS · CAMPUS</Text><Text style={styles.creator}>@{post.creatorName}</Text></View><Pressable disabled={!active} accessibilityRole="button" accessibilityLabel={muted ? 'Unmute feed' : 'Mute feed'} onPress={onToggleMute} style={styles.soundButton}><Ionicons name={muted ? 'volume-mute' : 'volume-high'} size={20} color="white" /></Pressable></View>
    <View style={styles.videoBottom}>
      <View style={styles.copy}><Text style={styles.videoTitle}>{post.title}</Text>{post.caption ? <Text style={styles.videoCaption} numberOfLines={3}>{post.caption}</Text> : null}</View>
      <View style={styles.actions}>
        <Pressable onPress={onLike} disabled={busy} style={styles.action}><Ionicons name={post.liked ? 'heart' : 'heart-outline'} size={31} color={post.liked ? '#FF4165' : 'white'} /><Text style={styles.actionText}>{post.likeCount}</Text></Pressable>
        <Pressable onPress={onSave} disabled={busy} style={styles.action}><Ionicons name={post.saved ? 'bookmark' : 'bookmark-outline'} size={28} color={post.saved ? '#FFD85D' : 'white'} /><Text style={styles.actionText}>{post.saved ? 'Saved' : 'Save'}</Text></Pressable>
      </View>
    </View>
  </View>;
}

const styles = StyleSheet.create({
  screen:{flex:1,backgroundColor:INK},feedArea:{flex:1},topBar:{height:48,flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:10,backgroundColor:INK},topActions:{flexDirection:'row',alignItems:'center'},topAction:{width:40,height:40,alignItems:'center',justifyContent:'center'},topTitle:{color:'white',fontSize:16,fontWeight:'800',letterSpacing:.3},
  videoSurface:{...StyleSheet.absoluteFillObject,alignItems:'center',justifyContent:'center',backgroundColor:INK},
  videoPage:{width:'100%',backgroundColor:INK,overflow:'hidden'},topShade:{...StyleSheet.absoluteFillObject,backgroundColor:'rgba(0,0,0,0.13)'},bottomShade:{position:'absolute',left:0,right:0,bottom:0,height:'43%',backgroundColor:'rgba(0,0,0,0.55)'},videoTop:{position:'absolute',left:16,right:14,top:14,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},feedLabel:{color:'rgba(255,255,255,.82)',fontSize:10,fontWeight:'800',letterSpacing:1.3},creator:{color:'white',fontSize:14,fontWeight:'700',marginTop:4},soundButton:{width:40,height:40,borderRadius:20,backgroundColor:'rgba(0,0,0,.4)',alignItems:'center',justifyContent:'center'},centerControl:{position:'absolute',left:'43%',top:'43%',width:56,height:56,borderRadius:28,alignItems:'center',justifyContent:'center',backgroundColor:'rgba(0,0,0,.22)'},videoBottom:{position:'absolute',left:16,right:14,bottom:20,flexDirection:'row',alignItems:'flex-end',gap:14},copy:{flex:1,paddingBottom:2},videoTitle:{color:'white',fontSize:18,fontWeight:'800',lineHeight:23},videoCaption:{color:'rgba(255,255,255,.93)',fontSize:13,lineHeight:18,marginTop:7},actions:{alignItems:'center',gap:19},action:{alignItems:'center',gap:4,minWidth:46},actionText:{color:'white',fontSize:11,fontWeight:'700'},empty:{flex:1,alignItems:'center',justifyContent:'center',paddingHorizontal:30,gap:12},emptyTitle:{color:'white',fontSize:19,fontWeight:'800',textAlign:'center'},emptyText:{color:'rgba(255,255,255,.72)',fontSize:14,textAlign:'center',lineHeight:20},signIn:{backgroundColor:'white',paddingHorizontal:24,paddingVertical:10,borderRadius:20,marginTop:6},signInText:{color:INK,fontWeight:'800'},
});
