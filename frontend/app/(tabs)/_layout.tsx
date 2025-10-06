import React from 'react'
import { Link, Tabs } from 'expo-router'
import { Button } from 'react-native'
import Options from '@/components/options'

export default function _layout() {
  return (
    <Tabs screenOptions={{headerShown: false}}>
        <Tabs.Screen name='index' options={({navigation}) => ({
          headerRight: () => (
            <>
              <Link href={'/search'}>
                <Button
                  title='Search'
                />
              </Link>
              <Options />
            </>
          )
        })} />
        <Tabs.Screen name='saved' />
        <Tabs.Screen name='post' />
        <Tabs.Screen name='download' />
        <Tabs.Screen name='profile' />
    </Tabs>
  )
}
