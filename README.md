This is a new [**React Native**](https://reactnative.dev) project, bootstrapped using [`@react-native-community/cli`](https://github.com/react-native-community/cli).

## Firestore backend

The app uses React Native Firebase (`@react-native-firebase/firestore`) with the Firebase project `uniresolve-44d5f`. Firestore stores:

- `users/{uid}`: student and staff profiles, account state, and notification token.
- `complaints/{id}`: complaint details, department classification, status, and Storage image URLs.
- `complaint_updates/{id}`: the status and response history for each complaint.

Authentication is handled by Firebase Authentication and complaint photos are stored in Firebase Storage. The app submits complaints as unassigned; a Cloud Function calls Groq to classify the complaint, drafts the department email, sends it over SMTP, and notifies the student with FCM. Admin status changes also trigger FCM notifications. Firestore rules are in `firestore.rules`; Firebase CLI deployment settings are in `firebase.json` and `.firebaserc`.

### Connect a Firebase project

The Android app configuration at `android/app/google-services.json` belongs to `uniresolve-44d5f`. Enable Cloud Firestore in that Firebase project before running the app. If you use a different Firebase project, replace the Android configuration with its `google-services.json` and update the default project in `.firebaserc`.

After signing in to Firebase CLI with an account that can administer this project, deploy the rules from the repository root:

```bash
npx firebase-tools deploy --only firestore:rules
```

New accounts are restricted to the `student` role by the rules. Assign `admin` or `staff` roles to approved university accounts through a trusted administrative process; the mobile app cannot grant those roles. Review the prototype rules against your institution's access policy before launch.

The admin navigation has an **Add users** tab for creating student, staff, and admin accounts. It is only shown to users whose Firestore profile role is `admin`. Account creation runs through the `createManagedUser` callable function, which checks the caller's active admin profile before it creates the Firebase Authentication user and matching Firestore profile. Deploy Cloud Functions before using this tab. Staff accounts can manage complaints but cannot create accounts.

### Configure complaint routing, email and push notifications

The routing backend is in `functions/`. Before deployment, install its dependencies and configure SMTP and recipient addresses for each department. Create `functions/.env.uniresolve-44d5f` with the non-secret values below, replacing every sample address with the university's real departmental mailbox:

```dotenv
SMTP_HOST=smtp.example.edu
SMTP_PORT=587
SMTP_SECURE=false
SMTP_FROM="UniResolve <complaints@example.edu>"
DEPARTMENT_EMAILS={"Academic":"academic@example.edu","Hostel":"hostel@example.edu","Transport":"transport@example.edu","IT Support":"it@example.edu","Facilities":"facilities@example.edu","Maintenance":"maintenance@example.edu"}
```

Do not commit actual SMTP credentials or API keys. Set them as Firebase secrets, then install and deploy:

```bash
npx firebase-tools functions:secrets:set GROQ_API_KEY
npx firebase-tools functions:secrets:set SMTP_USER
npx firebase-tools functions:secrets:set SMTP_PASSWORD
npm --prefix functions install
npx firebase-tools deploy --only functions,firestore:rules
```

Cloud Functions deployment requires the Firebase project to have billing enabled. Groq and SMTP accounts must also be configured. FCM delivery requires valid Firebase Cloud Messaging setup and a notification token from the signed-in user's device. If AI classification fails, the complaint stays saved for administrator review; if SMTP delivery fails, its status is recorded and the student is notified when possible.

Groq receives the complaint title and description to classify and draft the message. Keep sensitive personal or medical information out of complaint text unless the university has approved this external processing. For a strict data-residency requirement, run an open-weight model on university-managed infrastructure instead and replace the Groq request in `functions/index.js`.

# Getting Started

>**Note**: Make sure you have completed the [React Native - Environment Setup](https://reactnative.dev/docs/environment-setup) instructions till "Creating a new application" step, before proceeding.

## Step 1: Start the Metro Server

First, you will need to start **Metro**, the JavaScript _bundler_ that ships _with_ React Native.

To start Metro, run the following command from the _root_ of your React Native project:

```bash
# using npm
npm start

# OR using Yarn
yarn start
```

## Step 2: Start your Application

Let Metro Bundler run in its _own_ terminal. Open a _new_ terminal from the _root_ of your React Native project. Run the following command to start your _Android_ or _iOS_ app:

### For Android

```bash
# using npm
npm run android

# OR using Yarn
yarn android
```

### For iOS

```bash
# using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up _correctly_, you should see your new app running in your _Android Emulator_ or _iOS Simulator_ shortly provided you have set up your emulator/simulator correctly.

This is one way to run your app — you can also run it directly from within Android Studio and Xcode respectively.

## Step 3: Modifying your App

Now that you have successfully run the app, let's modify it.

1. Open `App.tsx` in your text editor of choice and edit some lines.
2. For **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Developer Menu** (<kbd>Ctrl</kbd> + <kbd>M</kbd> (on Window and Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (on macOS)) to see your changes!

   For **iOS**: Hit <kbd>Cmd ⌘</kbd> + <kbd>R</kbd> in your iOS Simulator to reload the app and see your changes!

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

### Now what?

- If you want to add this new React Native code to an existing application, check out the [Integration guide](https://reactnative.dev/docs/integration-with-existing-apps).
- If you're curious to learn more about React Native, check out the [Introduction to React Native](https://reactnative.dev/docs/getting-started).

# Troubleshooting

If you can't get this to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.
