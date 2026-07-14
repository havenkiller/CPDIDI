import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, Image } from 'react-native';

import HomeScreen from '../screens/HomeScreen';
import MinefieldScreen from '../screens/MinefieldScreen';
import DashboardScreen from '../screens/DashboardScreen';
import ProfileScreen from '../screens/ProfileScreen';
import MoreScreen from '../screens/MoreScreen';
import FeedScreen from '../screens/FeedScreen';
import ExpenseScreen from '../screens/ExpenseScreen';
import BlindBoxScreen from '../screens/BlindBoxScreen';
import MyPostsScreen from '../screens/MyPostsScreen';
import AuthScreen from '../screens/AuthScreen';
import { useColors } from '../theme';
import { getToken, setToken } from '../services/api';
import * as api from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SkeletonCard } from '../components';
import {
  ICON_TAB_ANALYZE,
  ICON_TAB_MINEFIELD,
  ICON_TAB_DASHBOARD,
  ICON_TAB_PROFILE_MALE,
  ICON_TAB_PROFILE_FEMALE,
  ICON_TAB_MORE,
} from '../utils/icons';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const MoreStack = createNativeStackNavigator();

const TAB_ICONS: Record<string, any> = {
  '分析': ICON_TAB_ANALYZE,
  '雷区': ICON_TAB_MINEFIELD,
  '仪表盘': ICON_TAB_DASHBOARD,
  '更多': ICON_TAB_MORE,
};

function TabIcon({ label, gender, focused }: { label: string; gender?: string; focused?: boolean }) {
  const colors = useColors();
  const tintColor = focused ? colors.tabBarActive : colors.tabBarInactive;
  const imgStyle = { width: 28, height: 28, tintColor };
  if (label === '我的') {
    const src = gender === '女' ? ICON_TAB_PROFILE_FEMALE : ICON_TAB_PROFILE_MALE;
    return <Image source={src} style={imgStyle} />;
  }
  const src = TAB_ICONS[label];
  if (!src) return <Text style={{ fontSize: 20 }}>●</Text>;
  return <Image source={src} style={imgStyle} />;
}

function MoreStackScreen() {
  const colors = useColors();
  return (
    <MoreStack.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.primary,
        headerTitleStyle: { color: colors.textPrimary, fontWeight: '600', fontSize: 17 },
        headerShadowVisible: false,
        headerBackTitle: '更多',
      }}
    >
      <MoreStack.Screen name="MoreHome" component={MoreScreen} options={{ headerShown: false }} />
      <MoreStack.Screen name="Feed" component={FeedScreen} options={{ headerTitle: '分析广场' }} />
      <MoreStack.Screen name="Expenses" component={ExpenseScreen} options={{ headerTitle: 'AA记账' }} />
      <MoreStack.Screen name="BlindBox" component={BlindBoxScreen} options={{ headerTitle: '盲盒惩罚' }} />
      <MoreStack.Screen name="MyPosts" component={MyPostsScreen} options={{ headerTitle: '我的动态' }} />
    </MoreStack.Navigator>
  );
}

function MainTabs() {
  const colors = useColors();
  const [userGender, setUserGender] = useState<string>('男');

  useEffect(() => {
    if (getToken()) {
      api.auth.getProfile().then(p => {
        if (p.gender) setUserGender(p.gender);
      }).catch(() => {});
    }
  }, []);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600', marginTop: 2 },
        tabBarActiveTintColor: colors.tabBarActive,
        tabBarInactiveTintColor: colors.tabBarInactive,
        tabBarStyle: {
          backgroundColor: colors.tabBarBg,
          borderTopColor: colors.tabBarBorder,
          height: 65,
          paddingBottom: 8,
          paddingTop: 4,
        },
      }}
    >
      {[
        { name: '分析', comp: HomeScreen },
        { name: '雷区', comp: MinefieldScreen },
        { name: '仪表盘', comp: DashboardScreen },
        { name: '我的', comp: ProfileScreen },
        { name: '更多', comp: MoreStackScreen },
      ].map(({ name, comp }) => (
        <Tab.Screen
          key={name}
          name={name}
          component={comp}
          options={{ tabBarIcon: ({ focused }) => <TabIcon label={name} gender={userGender} focused={focused} /> }}
        />
      ))}
    </Tab.Navigator>
  );
}

function AuthGate() {
  const colors = useColors();
  const [ready, setReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('auth_token').then((token) => {
      if (token) { setToken(token); setAuthenticated(true); }
      setReady(true);
    }).catch(() => setReady(true));
  }, []);

  const handleAuth = async () => {
    const token = getToken();
    if (token) { await AsyncStorage.setItem('auth_token', token); setAuthenticated(true); }
  };

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg, padding: 32 }}>
        <SkeletonCard height={48} style={{ width: 200, borderRadius: 24, marginBottom: 16 }} />
        <View style={{ gap: 10, width: '100%' }}>
          <SkeletonCard height={14} />
          <SkeletonCard height={14} style={{ width: '60%' }} />
        </View>
      </View>
    );
  }
  if (!authenticated) { return <AuthScreen onAuth={handleAuth} />; }
  return <MainTabs />;
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Root" component={AuthGate} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
