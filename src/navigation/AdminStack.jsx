import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AdminDashboard from '../screens/admin/AdminDashboard';
import AdminComplaintsList from '../screens/admin/AdminComplaintsList';
import AdminComplaintDetail from '../screens/admin/AdminComplaintDetail';
import AdminManagementScreen from '../screens/admin/AdminManagementScreen';
import ProfileScreen from '../screens/student/ProfileScreen';
import {colors} from '../theme';
const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
function AdminListStack() {
  return (
    <Stack.Navigator screenOptions={{headerShown: false}}>
      <Stack.Screen
        name="AdminComplaintsList"
        component={AdminComplaintsList}
      />
      <Stack.Screen
        name="AdminComplaintDetail"
        component={AdminComplaintDetail}
      />
    </Stack.Navigator>
  );
}
export default function AdminStack({isAdministrator = false}) {
  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textTertiary,
        tabBarStyle: {height: 64, paddingTop: 8, paddingBottom: 8},
        tabBarIcon: ({color, size}) => (
          <Icon
            name={
              {
                Dashboard: 'view-dashboard-outline',
                Complaints: 'clipboard-list-outline',
                Members: 'account-group-outline',
                Profile: 'account-circle-outline',
              }[route.name]
            }
            size={size}
            color={color}
          />
        ),
      })}>
      <Tab.Screen name="Dashboard" component={AdminDashboard} />
      <Tab.Screen name="Complaints" component={AdminListStack} />
      {isAdministrator ? (
        <Tab.Screen
          name="Members"
          component={AdminManagementScreen}
          options={{tabBarLabel: 'Manage'}}
        />
      ) : null}
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
