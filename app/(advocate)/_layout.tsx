import React from 'react';
import { Stack } from 'expo-router';

export default function AdvocateStackLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="case-detail" />
      <Stack.Screen name="add-case" />
      <Stack.Screen name="assign-client" />
      <Stack.Screen name="case-success" />
      <Stack.Screen name="document-preview" />
      <Stack.Screen name="templates" />
      <Stack.Screen name="chats" />
      <Stack.Screen name="chat" />
    </Stack>
  );
}
