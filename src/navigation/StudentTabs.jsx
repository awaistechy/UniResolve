import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import HomeScreen from '../screens/student/HomeScreen';
import MyComplaintsScreen from '../screens/student/MyComplaintsScreen';
import SubmitComplaintScreen from '../screens/student/SubmitComplaintScreen';
import ComplaintDetailScreen from '../screens/student/ComplaintDetailScreen';
import ProfileScreen from '../screens/student/ProfileScreen';
import NotificationsScreen from '../screens/student/NotificationsScreen';
import {colors} from '../theme';
const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
function ComplaintsStack() {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen name="ComplaintsList" component={MyComplaintsScreen} />
      <Stack.Screen name="ComplaintDetail" component={ComplaintDetailScreen} />
      <Stack.Screen name="SubmitComplaint" component={SubmitComplaintScreen} />
    </Stack.Navigator>
  );
}
export default function StudentTabs() {
  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textTertiary,
        tabBarStyle: {
          height: 64,
          paddingTop: 8,
          paddingBottom: 8,
          borderTopColor: colors.border,
          backgroundColor: '#fff',
        },
        tabBarLabelStyle: {fontSize: 11, fontWeight: '600'},
        tabBarIcon: ({color, size, focused}) => {
          const names = {
            Home: 'home-variant',
            Complaints: 'clipboard-text-outline',
            Submit: 'plus-circle',
            Profile: 'account-circle-outline',
            Notifications: 'bell-outline',
          };
          return (
            <Icon
              name={names[route.name]}
              size={route.name === 'Submit' ? 29 : size}
              color={color}
            />
          );
        },
      })}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Complaints" component={ComplaintsStack} />
      <Tab.Screen
        name="Submit"
        component={SubmitComplaintScreen}
        options={{tabBarLabel: 'Submit'}}
      />
      <Tab.Screen name="Notifications" component={NotificationsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
