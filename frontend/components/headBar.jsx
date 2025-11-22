import React from 'react'
import { View, StyleSheet } from 'react-native'
import { Link } from 'expo-router';
import MenuOptions from './menuOptions';
import { MaterialIcons } from '@expo/vector-icons';

export default function HeadBar() {
  return (    
    <View style={styles.menuBar}>
        {/* Search Button */}
        {/* <Link href={'/search'}>
        <MaterialIcons 
            name={'search'} 
            size={32}
            color="#fff" 
        />
        </Link> */}
        {/* Menu Options */}
        <MenuOptions />
    </View>
  )
}

const styles = StyleSheet.create({
  menuBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    padding: 8
  },
});