import { Stack, Tabs } from 'expo-router';
import {
  HandCoins,
  LayoutDashboard,
  PackageOpen,
  ShoppingBag,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import RoleGate from '@/components/role-gate';
import { colors } from '@/components/ui';

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <>
      <RoleGate allowRoles={['ADMIN']}>
        <Tabs
          screenOptions={{
            tabBarActiveTintColor: colors.brand.blue,
            headerShown: false,
            tabBarStyle: {
              paddingTop: 10,
              paddingBottom: insets.bottom,
              height: 60 + insets.bottom,
              marginBottom: -insets.bottom,
            },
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
              tabBarIcon: ({ color }) => (
                <PackageOpen color={color} size={28} />
              ),
            }}
          />
          <Tabs.Screen
            name="orders"
            options={{
              title: 'Orders',
              tabBarIcon: ({ color }) => (
                <ShoppingBag color={color} size={28} />
              ),
            }}
          />
          <Tabs.Screen
            name="committees"
            options={{
              title: 'Committees',
              tabBarIcon: ({ color }) => <HandCoins color={color} size={28} />,
            }}
          />
        </Tabs>
      </RoleGate>
      <RoleGate allowRoles={['USER']}>
        <Stack
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen name="index" />
        </Stack>
      </RoleGate>
    </>
  );
}
