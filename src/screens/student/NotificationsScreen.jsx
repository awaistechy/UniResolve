import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, FlatList} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import ScreenShell from '../../components/ScreenShell';
import EmptyState from '../../components/EmptyState';
import {auth} from '../../services/firebase';
import {listenUserNotifications} from '../../services/notificationService';
import {colors} from '../../theme';

export default function NotificationsScreen() {
  const [items, setItems] = useState([]);
  useEffect(() => listenUserNotifications(auth().currentUser.uid, setItems, () => setItems([])), []);
  return <ScreenShell title="Notifications" scroll={false}><FlatList contentContainerStyle={{paddingBottom: 24}} data={items} keyExtractor={x => x.id} ListEmptyComponent={<EmptyState title="You’re all caught up" description="Admin updates and complaint status changes will appear here." />} renderItem={({item}) => <View style={s.card}><Icon name={item.type === 'complaint_status' ? 'clipboard-check-outline' : 'bullhorn-outline'} size={22} color={colors.primary}/><View style={s.copy}><Text style={s.title}>{item.title}</Text><Text style={s.body}>{item.body}</Text></View></View>} /></ScreenShell>;
}
const s = StyleSheet.create({card:{flexDirection:'row',gap:12,backgroundColor:'#fff',padding:16,marginHorizontal:16,marginVertical:6,borderRadius:14},copy:{flex:1},title:{fontSize:15,fontWeight:'700',color:colors.textPrimary},body:{fontSize:13,color:colors.textSecondary,marginTop:5}});
