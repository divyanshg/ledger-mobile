import { Stack, Tabs } from 'expo-router';
import {
  HandCoins,
  LayoutDashboard,
  PackageOpen,
  ShoppingBag,
  Users,
  UsersRound,
} from 'lucide-react-native';
import React from 'react';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/components/ui';
import { useRoles } from '@/lib/providers/roles-provider';

function useTabBarStyle() {
  const insets = useSafeAreaInsets();

  const tabHeight = Platform.select({
    ios: 90 + insets.bottom,
    android: 120 + insets.bottom,
  });

  return {
    paddingTop: 10,
    paddingBottom: insets.bottom,
    height: tabHeight,
    marginBottom: -insets.bottom,
  } as const;
}

function AdminTabs({ tabBarStyle }: { tabBarStyle: object }) {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.brand.blue,
        headerShown: false,
        tabBarStyle,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Accounts',
          tabBarIcon: ({ color }) => (
            <LayoutDashboard color={color} size={28} />
          ),
        }}
      />
      <Tabs.Screen
        name="products"
        options={{
          title: 'Products',
          tabBarIcon: ({ color }) => <PackageOpen color={color} size={28} />,
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: 'Orders',
          tabBarIcon: ({ color }) => <ShoppingBag color={color} size={28} />,
        }}
      />
      <Tabs.Screen
        name="committees"
        options={{
          title: 'Committees',
          tabBarIcon: ({ color }) => <HandCoins color={color} size={28} />,
        }}
      />
      <Tabs.Screen name="distributor" options={{ href: null }} />
      <Tabs.Screen name="agent-users" options={{ href: null }} />
    </Tabs>
  );
}

function DistributorTabs({ tabBarStyle }: { tabBarStyle: object }) {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.brand.blue,
        headerShown: false,
        tabBarStyle,
      }}
    >
      <Tabs.Screen
        name="distributor"
        options={{
          title: 'Admins',
          tabBarIcon: ({ color }) => <Users color={color} size={28} />,
        }}
      />
      <Tabs.Screen name="index" options={{ href: null }} />
      <Tabs.Screen name="products" options={{ href: null }} />
      <Tabs.Screen name="orders" options={{ href: null }} />
      <Tabs.Screen name="committees" options={{ href: null }} />
      <Tabs.Screen name="agent-users" options={{ href: null }} />
    </Tabs>
  );
}

function AgentTabs({ tabBarStyle }: { tabBarStyle: object }) {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.brand.blue,
        headerShown: false,
        tabBarStyle,
      }}
    >
      <Tabs.Screen
        name="agent-users"
        options={{
          title: 'Users',
          tabBarIcon: ({ color }) => <UsersRound color={color} size={28} />,
        }}
      />
      <Tabs.Screen name="index" options={{ href: null }} />
      <Tabs.Screen name="products" options={{ href: null }} />
      <Tabs.Screen name="orders" options={{ href: null }} />
      <Tabs.Screen name="committees" options={{ href: null }} />
      <Tabs.Screen name="distributor" options={{ href: null }} />
    </Tabs>
  );
}

function StaffTabs({ tabBarStyle }: { tabBarStyle: object }) {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.brand.blue,
        headerShown: false,
        tabBarStyle,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Accounts',
          tabBarIcon: ({ color }) => (
            <LayoutDashboard color={color} size={28} />
          ),
        }}
      />
      <Tabs.Screen
        name="products"
        options={{
          title: 'Products',
          tabBarIcon: ({ color }) => <PackageOpen color={color} size={28} />,
        }}
      />
      <Tabs.Screen
        name="committees"
        options={{
          title: 'Committees',
          tabBarIcon: ({ color }) => <HandCoins color={color} size={28} />,
        }}
      />
      <Tabs.Screen name="orders" options={{ href: null }} />
      <Tabs.Screen name="distributor" options={{ href: null }} />
      <Tabs.Screen name="agent-users" options={{ href: null }} />
    </Tabs>
  );
}

export default function TabLayout() {
  const tabBarStyle = useTabBarStyle();
  const { activeRole, isLoading } = useRoles();

  // Branches on activeRole (the profile the user picked via the profile
  // switcher, or its sensible default) - NOT the raw union of every role
  // the user holds. Branching on the raw role list meant switching to a
  // profile you also hold (e.g. an Agent's USER profile) silently did
  // nothing, since e.g. "has an AGENT profile" stayed true regardless of
  // which one was actually selected.

  // Don't render until roles are known — prevents mounting the wrong screen
  // (and firing forbidden API calls) during the initial hydration flash.
  if (isLoading) return null;

  if (activeRole === 'DISTRIBUTOR') {
    return <DistributorTabs tabBarStyle={tabBarStyle} />;
  }

  if (activeRole === 'STAFF') {
    return <StaffTabs tabBarStyle={tabBarStyle} />;
  }

  if (activeRole === 'AGENT') {
    return <AgentTabs tabBarStyle={tabBarStyle} />;
  }

  if (activeRole === 'ADMIN') {
    return <AdminTabs tabBarStyle={tabBarStyle} />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
    </Stack>
  );
}
