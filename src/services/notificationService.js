import messaging from '@react-native-firebase/messaging';
import {Platform, PermissionsAndroid} from 'react-native';
import {firestore} from './firebase';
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
    await firestore()
      .collection('users')
      .doc(uid)
      .set(
        {fcmToken: token, updatedAt: firestore.FieldValue.serverTimestamp()},
        {merge: true},
      );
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
export async function refreshNotificationToken(uid) {
  return messaging().onTokenRefresh(async token => {
    try {
      await firestore()
        .collection('users')
        .doc(uid)
        .set(
          {fcmToken: token, updatedAt: firestore.FieldValue.serverTimestamp()},
          {merge: true},
        );
    } catch (error) {}
  });
}
