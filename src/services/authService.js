import {auth, firestore} from './firebase';
import {friendlyAuthError} from '../utils/validators';
export async function registerUser({name, rollNumber, email, password}) {
  try {
    const credential = await auth().createUserWithEmailAndPassword(
      email.trim().toLowerCase(),
      password,
    );
    const uid = credential.user.uid;
    await firestore().collection('users').doc(uid).set({
      uid,
      name: name.trim(),
      rollNumber: rollNumber.trim(),
      email: email.trim().toLowerCase(),
      role: 'student',
      isActive: true,
      createdAt: firestore.FieldValue.serverTimestamp(),
      updatedAt: firestore.FieldValue.serverTimestamp(),
    });
    return credential.user;
  } catch (error) {
    throw new Error(friendlyAuthError(error.code));
  }
}
export async function loginUser(email, password) {
  try {
    const result = await auth().signInWithEmailAndPassword(
      email.trim().toLowerCase(),
      password,
    );
    const snap = await firestore()
      .collection('users')
      .doc(result.user.uid)
      .get();
    if (!snap.exists) {
      await auth().signOut();
      throw new Error(
        'Your user profile was not found. Contact the university administrator.',
      );
    }
    if (snap.data().isActive === false) {
      await auth().signOut();
      throw new Error('This account is disabled. Contact the administrator.');
    }
    return {user: result.user, profile: snap.data()};
  } catch (error) {
    if (error.message && !error.code) throw error;
    throw new Error(friendlyAuthError(error.code));
  }
}
export async function sendPasswordReset(email) {
  try {
    await auth().sendPasswordResetEmail(email.trim().toLowerCase());
  } catch (error) {
    throw new Error(friendlyAuthError(error.code));
  }
}
export async function getUserProfile(uid) {
  const doc = await firestore().collection('users').doc(uid).get();
  return doc.exists ? {uid: doc.id, ...doc.data()} : null;
}
export async function updateProfile(uid, data) {
  await firestore()
    .collection('users')
    .doc(uid)
    .update({...data, updatedAt: firestore.FieldValue.serverTimestamp()});
}
export async function logout() {
  await auth().signOut();
}
