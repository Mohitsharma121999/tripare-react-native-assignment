import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { TRAIT_LABELS } from '../../../constants/appConstants';
import type { ThemeColors } from '../../../constants/colors';
import type { Breed } from '../../../types/breed';
import { TraitScale } from '../components/TraitScale';

type Props = {
  breed: Breed;
  colors: ThemeColors;
};

const SCORE_KEYS = [
  'energy',
  'barking',
  'drooling',
  'grooming',
  'shedding',
  'trainability',
  'good_with_dogs',
  'apartment_friendly',
  'good_with_children',
  'good_with_strangers',
] as const;

export function TraitsTab({ breed, colors }: Props) {
  const { traits } = breed;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {SCORE_KEYS.map(key => (
        <TraitScale
          key={key}
          label={TRAIT_LABELS[key] ?? key}
          value={traits[key]}
          colors={colors}
        />
      ))}

      <TraitScale
        label={TRAIT_LABELS.exercise_minutes}
        value={traits.exercise_minutes}
        max={120}
        colors={colors}
      />

      {traits.temperament.length > 0 ? (
        <View style={styles.tagsWrap}>
          <Text style={[styles.tagsTitle, { color: colors.text }]}>Temperament</Text>
          <View style={styles.tags}>
            {traits.temperament.map(tag => (
              <View
                key={tag}
                style={[styles.tag, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
                <Text style={{ color: colors.text, fontSize: 13 }}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  tagsWrap: { marginTop: 8 },
  tagsTitle: { fontWeight: '700', marginBottom: 8 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
});