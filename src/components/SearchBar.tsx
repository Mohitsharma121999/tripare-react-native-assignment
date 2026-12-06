import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import type { ThemeColors } from '../constants/colors';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  colors: ThemeColors;
};

export function SearchBar({ value, onChangeText, colors }: Props) {
  return (
    <View style={[styles.wrap, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Search by name or alias…"
        placeholderTextColor={colors.textSecondary}
        style={[styles.input, { color: colors.text }]}
        autoCapitalize="none"
        autoCorrect={false}
        clearButtonMode="while-editing"
        accessibilityLabel="Search breeds"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: 16,
    marginTop: 12,
    borderWidth: 1,
    borderRadius: 10,
  },
  input: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
  },
});