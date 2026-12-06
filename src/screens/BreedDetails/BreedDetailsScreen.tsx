import React, { useEffect, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FeatureErrorBoundary } from '../../components/common/FeatureErrorBoundary';
import { getThemeColors } from '../../constants/colors';
import { useBreedById } from '../../hooks/useBreeds';
import type { RootStackParamList } from '../../navigation/types';
import { useGroupStore } from '../../store/groupStore';
import { refreshBreedDetail } from '../../services/sync/syncService';
import { GalleryTab } from './tabs/GalleryTab';
import { OverviewTab } from './tabs/OverviewTab';
import { TraitsTab } from './tabs/TraitsTab';

type TabKey = 'overview' | 'traits' | 'gallery';

export function BreedDetailsScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'BreedDetails'>>();
  const breedId = route.params.breedId;
  const breed = useBreedById(breedId);
  const groupsById = useGroupStore(s => s.groupsById);
  const scheme = useColorScheme();
  const colors = getThemeColors(scheme);
  const [tab, setTab] = useState<TabKey>('overview');

  useEffect(() => {
    void refreshBreedDetail(breedId);
  }, [breedId]);

  if (!breed) {
    return (
      <SafeAreaView style={[styles.centered, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>Breed not found in cache.</Text>
      </SafeAreaView>
    );
  }

  const groupName = groupsById[breed.groupId]?.name ?? 'Unknown group';

  return (
    <FeatureErrorBoundary title="Breed details failed">
      <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]} edges={['bottom']}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <Text style={[styles.title, { color: colors.text }]}>{breed.name}</Text>
          <Text style={{ color: colors.textSecondary }}>{groupName}</Text>
        </View>

        <View style={[styles.tabs, { borderBottomColor: colors.border }]}>
          {(['overview', 'traits', 'gallery'] as TabKey[]).map(key => {
            const active = tab === key;
            return (
              <Pressable
                key={key}
                onPress={() => setTab(key)}
                style={[styles.tab, active && { borderBottomColor: colors.primary }]}>
                <Text
                  style={{
                    color: active ? colors.primary : colors.textSecondary,
                    fontWeight: active ? '700' : '500',
                    textTransform: 'capitalize',
                  }}>
                  {key}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.panel}>
          {tab === 'overview' ? (
            <OverviewTab breed={breed} groupName={groupName} colors={colors} />
          ) : null}
          {tab === 'traits' ? <TraitsTab breed={breed} colors={colors} /> : null}
          {tab === 'gallery' ? <GalleryTab breed={breed} colors={colors} /> : null}
        </View>
      </SafeAreaView>
    </FeatureErrorBoundary>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: { fontSize: 22, fontWeight: '800', marginBottom: 4 },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  panel: { flex: 1 },
});