import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MainTabNavigator from "@/navigation/MainTabNavigator";
import AddTransactionScreen from "@/screens/AddTransactionScreen";
import AddBudgetScreen from "@/screens/AddBudgetScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type RootStackParamList = {
  Main: undefined;
  AddTransaction: undefined;
  AddBudget: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Main"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AddTransaction"
        component={AddTransactionScreen}
        options={{
          presentation: "modal",
          headerTitle: "Add Transaction",
        }}
      />
      <Stack.Screen
        name="AddBudget"
        component={AddBudgetScreen}
        options={{
          presentation: "modal",
          headerTitle: "New Budget",
        }}
      />
    </Stack.Navigator>
  );
}
