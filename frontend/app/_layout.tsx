import React from 'react'
import { Stack } from 'expo-router'

export default function _layout() {
  return (
    <Stack>
      <Stack.Screen name='(tabs)' options={{headerShown: false}} />
      <Stack.Screen name='search' />
      <Stack.Screen name='setting' />
      <Stack.Screen name='login' />
      <Stack.Screen name='user_management' />
      <Stack.Screen name='mezmur_management' />
      <Stack.Screen name='about' />
      <Stack.Screen name='help' />
    </Stack>
  )
}
