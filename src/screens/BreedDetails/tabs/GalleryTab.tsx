import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { ThemeColors } from '../../../constants/colors';
import type { Breed } from '../../../types/breed';
import {
  getGalleryMediumUrl,
  upgradeToMedium,
} from '../../../services/cache/imageCache';

type Props = {
  breed: Breed;
  colors: ThemeColors;
};

const { width } = Dimensions.get('window');

export function GalleryTab({ breed, colors }: Props) {
  const [index, setIndex] = useState(0);
  const images = breed.images;

  useEffect(() => {
    const url = images[index] ? getGalleryMediumUrl(images[index]) : undefined;
    if (url) {
      void upgradeToMedium(url);
    }
  }, [images, index]);

  if (images.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={{ color: colors.textSecondary }}>No images for this breed yet.</Text>
      </View>
    );
  }

  const current = images[index];

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={e => {
          const next = Math.round(e.nativeEvent.contentOffset.x / width);
          setIndex(next);
        }}>
        {images.map(image => {
          const uri = getGalleryMediumUrl(image);
          return (
            <Image
              key={image.id}
              source={{ uri }}
              style={[styles.image, { width }]}
              resizeMode="cover"
              accessibilityLabel={`${breed.name} photo`}
            />
          );
        })}
      </ScrollView>

      <Text style={[styles.counter, { color: colors.textSecondary }]}>
        {index + 1} / {images.length}
      </Text>

      <View style={[styles.attribution, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.attrTitle, { color: colors.text }]}>Attribution</Text>
        <Text style={{ color: colors.textSecondary }}>
          Photo by {current.attribution.author} ({current.attribution.license})
        </Text>
        <Text style={{ color: colors.textSecondary, marginTop: 4 }}>
          Source: {current.attribution.source}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 24 },
  image: {
    height: 280,
  },
  counter: {
    textAlign: 'center',
    marginTop: 8,
    fontSize: 13,
  },
  attribution: {
    margin: 16,
    padding: 12,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
  },
  attrTitle: {
    fontWeight: '700',
    marginBottom: 6,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
});