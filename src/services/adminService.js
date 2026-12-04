import {auth} from './firebase';
import firebase from '@react-native-firebase/app';

const FUNCTION_REGION = 'us-central1';

export async function createManagedUser({
  name,
  rollNumber,
  email,
  password,
  role,
}) {
  const currentUser = auth().currentUser;
  if (!currentUser) throw new Error('Sign in with an administrator account first.');

  const projectId = firebase.app().options.projectId;
  if (!projectId) throw new Error('Firebase project configuration is missing.');

  const token = await currentUser.getIdToken();
  let response;
  try {
    response = await fetch(
      `https://${FUNCTION_REGION}-${projectId}.cloudfunctions.net/createManagedUser`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          data: {name, rollNumber, email, password, role},
        }),
      },
    );
  } catch (error) {
    throw new Error('Could not connect to the account service. Check your connection.');
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.error) {
    const status = payload.error?.status;
    const messages = {
      ALREADY_EXISTS: 'An account already uses this email address.',
      PERMISSION_DENIED: 'Only an active administrator can add accounts.',
      UNAUTHENTICATED: 'Your session expired. Sign in again and retry.',
      INVALID_ARGUMENT: payload.error?.message || 'Check the account details and try again.',
      NOT_FOUND: 'The account service is not deployed to this Firebase project yet.',
    };
    throw new Error(
      messages[status] || payload.error?.message || 'The account could not be created. Try again.',
    );
  }

  return payload.result;
}
