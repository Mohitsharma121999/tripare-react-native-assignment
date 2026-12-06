import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { ThemeColors } from '../../../constants/colors';

type Props = {
  label: string;
  value: number;
  max?: number;
  colors: ThemeColors;
};

export function TraitScale({ label, value, max = 5, colors }: Props) {
  const ratio = Math.min(Math.max(value / max, 0), 1);

  return (
    <View style={styles.row} accessibilityLabel={`${label}, ${value} out of ${max}`}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <View style={[styles.track, { backgroundColor: colors.traitTrack }]}>
        <View
          style={[
            styles.fill,
            { width: `${ratio * 100}%`, backgroundColor: colors.traitFill },
          ]}
        />
      </View>
      <Text style={[styles.value, { color: colors.textSecondary }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  track: {
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 5,
  },
  value: {
    marginTop: 4,
    fontSize: 12,
    textAlign: 'right',
  },
});