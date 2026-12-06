import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { getThemeColors } from '../../constants/colors';
import { formatLastSynced } from '../../utils/formatters';
import type { ThemeColors } from '../../constants/colors';

type Props = {
  isOffline: boolean;
  isSyncing: boolean;
  lastSyncedAt: number | null;
  error: string | null;
  colorScheme: 'light' | 'dark' | null;
};

export function SyncBanner({
  isOffline,
  isSyncing,
  lastSyncedAt,
  error,
  colorScheme,
}: Props) {
  const colors = getThemeColors(colorScheme);
  const styles = makeStyles(colors);

  if (!isOffline && !error && !isSyncing && lastSyncedAt) {
    return (
      <View style={styles.subtle}>
        <Text style={styles.subtleText}>{formatLastSynced(lastSyncedAt)}</Text>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.banner,
        error ? styles.errorBanner : isOffline ? styles.offlineBanner : styles.syncBanner,
      ]}>
      {isSyncing ? <ActivityIndicator size="small" color={colors.primary} /> : null}
      <Text style={styles.bannerText}>
        {error ??
          (isOffline
            ? 'You are offline — showing cached breeds.'
            : isSyncing
              ? 'Syncing breeds…'
              : formatLastSynced(lastSyncedAt))}
      </Text>
    </View>
  );
}

function makeStyles(colors: ThemeColors) {
  return StyleSheet.create({
    subtle: {
      paddingHorizontal: 16,
      paddingVertical: 6,
      backgroundColor: colors.surface,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    subtleText: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    banner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    offlineBanner: {
      backgroundColor: colors.bannerOffline,
    },
    errorBanner: {
      backgroundColor: colors.bannerError,
    },
    syncBanner: {
      backgroundColor: colors.surface,
    },
    bannerText: {
      flex: 1,
      fontSize: 13,
      color: colors.text,
    },
  });
}