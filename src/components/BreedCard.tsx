import React, { memo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { ThemeColors } from '../constants/colors';
import type { Breed } from '../types/breed';
import { getListThumbnailUrl } from '../services/cache/imageCache';
import { getSizeBand, SIZE_BAND_LABELS } from '../utils/sizeCalculator';

type Props = {
  breed: Breed;
  onPress: (breedId: string) => void;
  colors: ThemeColors;
};

function BreedCardComponent({ breed, onPress, colors }: Props) {
  const thumb = getListThumbnailUrl(breed);
  const sizeBand = SIZE_BAND_LABELS[getSizeBand(breed)];

  return (
    <Pressable
      onPress={() => onPress(breed.id)}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: pressed ? 0.92 : 1,
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${breed.name}, ${sizeBand}`}>
      {thumb ? (
        <Image source={{ uri: thumb }} style={styles.thumb} resizeMode="cover" />
      ) : (
        <View style={[styles.thumb, styles.thumbPlaceholder, { backgroundColor: colors.border }]} />
      )}
      <View style={styles.meta}>
        <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
          {breed.name}
        </Text>
        <Text style={[styles.sub, { color: colors.textSecondary }]} numberOfLines={1}>
          {sizeBand}
          {breed.hypoallergenic ? ' · Hypoallergenic' : ''}
        </Text>
      </View>
    </Pressable>
  );
}

export const BreedCard = memo(BreedCardComponent);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    minHeight: 72,
  },
  thumb: {
    width: 72,
    height: 72,
  },
  thumbPlaceholder: {},
  meta: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
  },
  sub: {
    fontSize: 13,
    marginTop: 4,
  },
});