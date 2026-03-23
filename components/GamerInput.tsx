import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

const GamerInput = ({ icon, placeholder, value, onChangeText, secureTextEntry }: any) => (
  <View style={styles.inputContainer}>
    <MaterialCommunityIcons name={icon} size={18} color="rgba(13, 127, 242, 0.5)" style={styles.icon} />
    <TextInput
      style={styles.input}
      placeholder={placeholder}
      placeholderTextColor="#475569" // slate-600
      value={value}
      onChangeText={onChangeText}
      secureTextEntry={secureTextEntry}
    />
  </View>
);

const styles = StyleSheet.create({
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderWidth: 1,
    borderColor: 'rgba(13, 127, 242, 0.3)',
    borderRadius: 4,
    marginBottom: 8,
    paddingHorizontal: 10,
    height: 40,
  },
  icon: { marginRight: 8 },
  input: { flex: 1, color: '#fff', fontSize: 10 },
});

export default GamerInput;