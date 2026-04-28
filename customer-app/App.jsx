import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CustomerProvider, useCustomer } from './src/context/CustomerContext';
import SubmitTicket from './src/screens/SubmitTicket';
import TicketStatus from './src/screens/TicketStatus';
import TicketHistory from './src/screens/TicketHistory';
import { colors } from './src/styles';
import { View, Text, StyleSheet } from 'react-native';

const Stack = createNativeStackNavigator();

function ConnectionBadge() {
  const { connected } = useCustomer();
  return (
    <View style={[styles.connBadge, { backgroundColor: connected ? '#eafaf1' : '#fdecea' }]}>
      <View style={[styles.connDot, { backgroundColor: connected ? colors.success : colors.danger }]} />
      <Text style={[styles.connText, { color: connected ? colors.success : colors.danger }]}>
        {connected ? 'Live' : 'Offline'}
      </Text>
    </View>
  );
}

function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="SubmitTicket"
        screenOptions={{
          headerStyle: { backgroundColor: colors.white },
          headerTintColor: colors.text,
          headerTitleStyle: { fontSize: 15, fontWeight: '600' },
          headerShadowVisible: false,
          headerRight: () => <ConnectionBadge />,
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen
          name="SubmitTicket"
          component={SubmitTicket}
          options={{ title: 'Support Request' }}
        />
        <Stack.Screen
          name="TicketStatus"
          component={TicketStatus}
          options={{ title: 'Ticket Status' }}
        />
        <Stack.Screen
          name="TicketHistory"
          component={TicketHistory}
          options={{ title: 'My Tickets' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <CustomerProvider>
        <AppNavigator />
      </CustomerProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  connBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 4,
    gap: 5,
  },
  connDot: { width: 7, height: 7, borderRadius: 4 },
  connText: { fontSize: 11, fontWeight: '600' },
});
