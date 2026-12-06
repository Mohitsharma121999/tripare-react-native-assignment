import React, { useCallback, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BreedCard } from '../../components/BreedCard';
import { FilterModal } from '../../components/FilterModal';
import { SearchBar } from '../../components/SearchBar';
import { FeatureErrorBoundary } from '../../components/common/FeatureErrorBoundary';
import { SyncBanner } from '../../components/common/SyncBanner';
import { getThemeColors } from '../../constants/colors';
import { useDebounce } from '../../hooks/useDebounce';
import { useFilteredBreedList, useBreedsSync } from '../../hooks/useBreeds';
import { useBreedStore } from '../../store/breedStore';
import type { RootStackParamList } from '../../navigation/types';
import { countActiveFilters } from '../../utils/filters';
import type { FlatListRow } from '../../utils/filters';

export function BreedListScreen() {
  const scheme = useColorScheme();
  const colors = getThemeColors(scheme);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [filterOpen, setFilterOpen] = useState(false);

  const filters = useBreedStore(s => s.filters);
  const setFilters = useBreedStore(s => s.setFilters);
  const replaceFilters = useBreedStore(s => s.replaceFilters);
  const [search, setSearch] = useState(filters.search);
  const debouncedSearch = useDebounce(search, 300);

  React.useEffect(() => {
    setFilters({ search: debouncedSearch });
  }, [debouncedSearch, setFilters]);

  const { isSyncing, syncError, lastSyncedAt, isOffline, refetch, isInitialLoading } =
    useBreedsSync();
  const { rows, filtered } = useFilteredBreedList();
  const activeFilterCount = countActiveFilters(filters);

  const onPressBreed = useCallback(
    (breedId: string) => {
      navigation.navigate('BreedDetails', { breedId });
    },
    [navigation],
  );

  const renderItem = useCallback(
    ({ item }: { item: FlatListRow }) => {
      if (item.type === 'header') {
        return (
          <View style={[styles.sectionHeader, { backgroundColor: colors.background }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{item.title}</Text>
          </View>
        );
      }
      return <BreedCard breed={item.breed} onPress={onPressBreed} colors={colors} />;
    },
    [colors, onPressBreed],
  );

  const getItemType = useCallback((item: FlatListRow) => item.type, []);

  return (
    <FeatureErrorBoundary title="Breed list failed" onRetry={() => void refetch()}>
      <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]} edges={['top']}>
        <View style={styles.topRow}>
          <Text style={[styles.heading, { color: colors.text }]}>Dog Breeds</Text>
          <Pressable
            onPress={() => setFilterOpen(true)}
            style={[styles.filterBtn, { borderColor: colors.border }]}
            accessibilityRole="button"
            accessibilityLabel="Open filters">
            <Text style={{ color: colors.primary, fontWeight: '600' }}>
              Filters{activeFilterCount ? ` (${activeFilterCount})` : ''}
            </Text>
          </Pressable>
        </View>

        <SyncBanner
          isOffline={isOffline}
          isSyncing={isSyncing}
          lastSyncedAt={lastSyncedAt}
          error={syncError}
          colorScheme={scheme}
        />

        <SearchBar value={search} onChangeText={setSearch} colors={colors} />

        <Text style={[styles.count, { color: colors.textSecondary }]}>
          {isInitialLoading ? 'Loading…' : `${filtered.length} breeds`}
        </Text>

        <View style={styles.listWrap}>
          <FlashList
            data={rows}
            renderItem={renderItem}
            getItemType={getItemType}
            keyExtractor={item => item.key}
            refreshControl={
              <RefreshControl refreshing={isSyncing} onRefresh={() => void refetch()} />
            }
            ListEmptyComponent={
              !isInitialLoading ? (
                <Text style={[styles.empty, { color: colors.textSecondary }]}>
                  No breeds match your filters.
                </Text>
              ) : null
            }
          />
        </View>

        <FilterModal
          visible={filterOpen}
          onClose={() => setFilterOpen(false)}
          filters={filters}
          onApply={replaceFilters}
          colors={colors}
        />
      </SafeAreaView>
    </FeatureErrorBoundary>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  heading: { fontSize: 24, fontWeight: '800' },
  filterBtn: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  count: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 4,
    fontSize: 13,
  },
  listWrap: { flex: 1, minHeight: 2 },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 6,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  empty: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 15,
  },
});