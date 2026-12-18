import { Ionicons } from '@expo/vector-icons';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ButterflyLoader } from '@/src/components/ButterflyLoader';
import type { Event } from '@campusflow/shared';
import { COLLECTIONS } from '@campusflow/shared';
import { approveEventCallable, db, rejectEventCallable } from '@/src/config/firebase';
import { useTheme } from '@/src/hooks/useTheme';
import { useThemedStyles } from '@/src/hooks/useThemedStyles';
import type { AppTheme } from '@/src/lib/themeStore';
import { borderRadius, spacing } from '@/src/theme';

type PendingEvent = Event & { id: string };
export default function AdminEventApprovalsScreen() {
  const { colors } = useTheme(); const styles = useThemedStyles(createStyles);
  const [events,setEvents] = useState<PendingEvent[]>([]); const [loading,setLoading] = useState(true); const [refreshing,setRefreshing] = useState(false);
  const load = useCallback(async()=>{try{const snap=await getDocs(query(collection(db,COLLECTIONS.EVENTS),where('status','==','PENDING_ADMIN_REVIEW')));setEvents(snap.docs.map(d=>({...(d.data() as Event),id:d.id})));}catch{Alert.alert('Could not load approvals','Check the connection and try again.');}finally{setLoading(false);setRefreshing(false);}},[]);
  useEffect(()=>{void load();},[load]);
  const moderate=(event:PendingEvent, approve:boolean)=>Alert.alert(approve?'Approve hosted event?':'Reject hosted event?',event.title,[{text:'Cancel',style:'cancel'},{text:approve?'Approve':'Reject',style:approve?'default':'destructive',onPress:async()=>{try{if(approve)await approveEventCallable({eventId:event.id});else await rejectEventCallable({eventId:event.id,reason:'Not approved by app administrator'});await load();}catch{Alert.alert('Action failed','The event could not be updated.');}}}]);
  return <ScrollView style={styles.container} contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={()=>{setRefreshing(true);void load();}} />}><Text style={styles.title}>Hosted event approvals</Text><Text style={styles.caption}>Events remain hidden from students until approved.</Text>{loading?<ButterflyLoader color={colors.primary}/>:events.length===0?<View style={styles.empty}><Ionicons name="checkmark-circle-outline" size={32} color={colors.primary}/><Text style={styles.name}>No events awaiting review</Text></View>:events.map(event=><View key={event.id} style={styles.card}><Text style={styles.name}>{event.title}</Text><Text style={styles.meta}>{event.organizerName} · {event.type}</Text><Text style={styles.description} numberOfLines={4}>{event.description}</Text><View style={styles.actions}><Pressable onPress={()=>moderate(event,true)} style={[styles.button,{backgroundColor:colors.primary}]}><Text style={styles.buttonText}>Approve</Text></Pressable><Pressable onPress={()=>moderate(event,false)} style={[styles.button,{borderColor:colors.error,borderWidth:1}]}><Text style={[styles.buttonText,{color:colors.error}]}>Reject</Text></Pressable></View></View>)}</ScrollView>;
}
const createStyles=(t:AppTheme)=>StyleSheet.create({container:{flex:1,backgroundColor:t.colors.background},content:{padding:spacing.md,gap:spacing.md},title:{...t.typography.heading},caption:{...t.typography.caption},card:{backgroundColor:t.colors.surface,borderRadius:borderRadius.md,padding:spacing.md,gap:spacing.sm},empty:{alignItems:'center',padding:spacing.xl,gap:spacing.sm},name:{fontSize:16,fontWeight:'700',color:t.colors.text},meta:{fontSize:13,color:t.colors.textMuted},description:{fontSize:14,color:t.colors.text,lineHeight:20},actions:{flexDirection:'row',gap:spacing.sm,marginTop:spacing.sm},button:{paddingHorizontal:spacing.md,paddingVertical:spacing.sm,borderRadius:borderRadius.sm},buttonText:{color:t.colors.white,fontWeight:'700'}});
