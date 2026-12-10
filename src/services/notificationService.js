import messaging from '@react-native-firebase/messaging';
import {Platform, PermissionsAndroid} from 'react-native';
import {firestore} from './firebase';

function saveNotificationToken(uid, token) {
  const tokenId = encodeURIComponent(token);
  const ref = firestore()
    .collection('users')
    .doc(uid)
    .collection('notification_tokens')
    .doc(tokenId);
  return ref.get().then(snapshot => ref.set(
    {
      token,
      platform: Platform.OS === 'android' || Platform.OS === 'ios' ? Platform.OS : 'other',
      createdAt: snapshot.exists ? snapshot.data().createdAt : firestore.FieldValue.serverTimestamp(),
      updatedAt: firestore.FieldValue.serverTimestamp(),
    },
    {merge: true},
  ));
}

export async function registerForNotifications(uid) {
  try {
    if (Platform.OS === 'android' && Number(Platform.Version) >= 33)
      await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
      );
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;
    if (!enabled) return null;
    const token = await messaging().getToken();
    await saveNotificationToken(uid, token);
    return token;
  } catch (error) {
    return null;
  }
}
export function listenForegroundMessages(onMessage) {
  return messaging().onMessage(async message => {
    onMessage({
      title: message.notification?.title || 'Uni Resolve',
      body: message.notification?.body || 'You have a new update.',
    });
  });
}
export function refreshNotificationToken(uid) {
  return messaging().onTokenRefresh(async token => {
    try {
      await saveNotificationToken(uid, token);
    } catch (error) {}
  });
}

export function listenUserNotifications(uid, onData, onError) {
  return firestore().collection('users').doc(uid).collection('notifications')
    .orderBy('createdAt', 'desc').onSnapshot(snapshot => onData(snapshot.docs.map(d => ({id: d.id, ...d.data()}))), onError);
}

export async function publishAdminUpdate({title, body}) {
  const users = await firestore().collection('users').where('role', '==', 'student').get();
  const batch = firestore().batch();
  users.docs.forEach(user => {
    const ref = user.ref.collection('notifications').doc();
    batch.set(ref, {title: title.trim(), body: body.trim(), type: 'announcement', read: false, createdAt: firestore.FieldValue.serverTimestamp()});
  });
  await batch.commit();
}
