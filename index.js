/**
 * @format
 */

import {AppRegistry} from 'react-native';
import App from './App';
import {name as appName} from './app.json';

// React Native Firebase v21 emits a warning for every use of its supported
// namespaced API. Remove this flag after the app is migrated to the modular API.
global.RNFB_SILENCE_MODULAR_DEPRECATION_WARNINGS = true;

AppRegistry.registerComponent(appName, () => App);
