import { Redirect } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';

export default function Options() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(null);
  const [items, setItems] = useState([
    { label: 'Setting', value: 'setting' },
    { label: 'Login', value: 'login' },
    { label: 'User Management', value: 'user_management' },
    { label: 'Mezmur Management', value: 'mezmur_management' },
    { label: 'About', value: 'about' },
    { label: 'Help', value: 'help' }
  ]);

  if (value) {
    return <Redirect href={`/${value}`} />
  }

  return (
    <View>
      <DropDownPicker
        open={open}
        value={value}
        items={items}
        setOpen={setOpen}
        setValue={setValue}
        setItems={setItems}
        placeholder="Options"
          placeholderTextColor="gray"
      />
    </View>
  );
}
