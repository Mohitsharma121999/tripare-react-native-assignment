import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { ThemeColors } from '../constants/colors';
import type {
  BreedFilters,
  CoatLengthFilter,
  SizeBand,
  TraitFilterKey,
} from '../types/breed';
import { DEFAULT_FILTERS } from '../types/breed';
import { SIZE_BAND_LABELS } from '../utils/sizeCalculator';
import { useGroupStore } from '../store/groupStore';

type Props = {
  visible: boolean;
  onClose: () => void;
  filters: BreedFilters;
  onApply: (filters: BreedFilters) => void;
  colors: ThemeColors;
};

const COAT_OPTIONS: CoatLengthFilter[] = ['short', 'medium', 'long', 'wire'];
const SIZE_OPTIONS: SizeBand[] = ['small', 'medium', 'large', 'giant'];
const TRAIT_OPTIONS: { key: TraitFilterKey; label: string }[] = [
  { key: 'good_with_children', label: 'Good with children' },
  { key: 'good_with_dogs', label: 'Good with dogs' },
  { key: 'good_with_strangers', label: 'Good with strangers' },
];

function toggleId(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter(x => x !== id) : [...list, id];
}

function toggleEnum<T extends string>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter(x => x !== value) : [...list, value];
}

export function FilterModal({ visible, onClose, filters, onApply, colors }: Props) {
  const groupsById = useGroupStore(s => s.groupsById);
  const groupIds = useGroupStore(s => s.groupIds);
  const [draft, setDraft] = useState(filters);

  React.useEffect(() => {
    if (visible) {
      setDraft(filters);
    }
  }, [visible, filters]);

  const groups = useMemo(
    () => groupIds.map(id => groupsById[id]).filter(Boolean),
    [groupIds, groupsById],
  );

  const styles = makeStyles(colors);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Filters</Text>
          <Pressable onPress={onClose} accessibilityRole="button">
            <Text style={[styles.link, { color: colors.primary }]}>Close</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <Section title="Breed group" colors={colors}>
            <ChipGrid
              items={groups.map(g => ({ id: g.id, label: g.name.replace(' Group', '') }))}
              selected={draft.groupIds}
              onToggle={id => setDraft(d => ({ ...d, groupIds: toggleId(d.groupIds, id) }))}
              colors={colors}
            />
          </Section>

          <Section title="Size" colors={colors}>
            <ChipGrid
              items={SIZE_OPTIONS.map(s => ({ id: s, label: SIZE_BAND_LABELS[s] }))}
              selected={draft.sizeBands}
              onToggle={id =>
                setDraft(d => ({
                  ...d,
                  sizeBands: toggleEnum(d.sizeBands, id as SizeBand),
                }))
              }
              colors={colors}
            />
          </Section>

          <Section title="Coat length" colors={colors}>
            <ChipGrid
              items={COAT_OPTIONS.map(c => ({
                id: c,
                label: c.charAt(0).toUpperCase() + c.slice(1),
              }))}
              selected={draft.coatLengths}
              onToggle={id =>
                setDraft(d => ({
                  ...d,
                  coatLengths: toggleEnum(d.coatLengths, id as CoatLengthFilter),
                }))
              }
              colors={colors}
            />
          </Section>

          <Section title="Hypoallergenic" colors={colors}>
            <ChipGrid
              items={[
                { id: 'yes', label: 'Yes' },
                { id: 'no', label: 'No' },
              ]}
              selected={
                draft.hypoallergenic === null
                  ? []
                  : [draft.hypoallergenic ? 'yes' : 'no']
              }
              onToggle={id => {
                setDraft(d => ({
                  ...d,
                  hypoallergenic: id === 'yes',
                }));
              }}
              colors={colors}
            />
          </Section>

          <Section title="Trait minimum (1–5)" colors={colors}>
            {TRAIT_OPTIONS.map(opt => {
              const current = draft.traitThresholds[opt.key];
              return (
                <View key={opt.key} style={styles.traitRow}>
                  <Text style={[styles.traitLabel, { color: colors.text }]}>{opt.label}</Text>
                  <View style={styles.scoreRow}>
                    {[0, 1, 2, 3, 4, 5].map(score => {
                      const active = current === score || (score === 0 && current === undefined);
                      return (
                        <Pressable
                          key={score}
                          style={[
                            styles.scoreChip,
                            {
                              backgroundColor: active ? colors.primary : colors.surface,
                              borderColor: colors.border,
                            },
                          ]}
                          onPress={() =>
                            setDraft(d => {
                              const next = { ...d.traitThresholds };
                              if (score === 0) {
                                delete next[opt.key];
                              } else {
                                next[opt.key] = score;
                              }
                              return { ...d, traitThresholds: next };
                            })
                          }>
                          <Text
                            style={{
                              color: active ? colors.primaryText : colors.text,
                              fontSize: 12,
                            }}>
                            {score === 0 ? 'Any' : score}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              );
            })}
          </Section>
        </ScrollView>

        <View style={[styles.footer, { borderTopColor: colors.border }]}>
          <Pressable
            style={styles.footerBtn}
            onPress={() => {
              setDraft(DEFAULT_FILTERS);
              onApply(DEFAULT_FILTERS);
              onClose();
            }}>
            <Text style={{ color: colors.textSecondary }}>Reset</Text>
          </Pressable>
          <Pressable
            style={[styles.applyBtn, { backgroundColor: colors.primary }]}
            onPress={() => {
              onApply(draft);
              onClose();
            }}>
            <Text style={{ color: colors.primaryText, fontWeight: '700' }}>Apply</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function Section({
  title,
  children,
  colors,
}: {
  title: string;
  children: React.ReactNode;
  colors: ThemeColors;
}) {
  return (
    <View style={{ marginBottom: 20 }}>
      <Text style={{ fontWeight: '700', color: colors.text, marginBottom: 8 }}>{title}</Text>
      {children}
    </View>
  );
}

function ChipGrid({
  items,
  selected,
  onToggle,
  colors,
}: {
  items: { id: string; label: string }[];
  selected: string[];
  onToggle: (id: string) => void;
  colors: ThemeColors;
}) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {items.map(item => {
        const active = selected.includes(item.id);
        return (
          <Pressable
            key={item.id}
            onPress={() => onToggle(item.id)}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: active ? colors.primary : colors.surface,
            }}>
            <Text style={{ color: active ? colors.primaryText : colors.text, fontSize: 13 }}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function makeStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { flex: 1 },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 16,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    title: { fontSize: 18, fontWeight: '700' },
    link: { fontSize: 16, fontWeight: '600' },
    content: { padding: 16, paddingBottom: 40 },
    traitRow: { marginBottom: 12 },
    traitLabel: { fontSize: 14, marginBottom: 6 },
    scoreRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    scoreChip: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 8,
      borderWidth: 1,
    },
    footer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 16,
      borderTopWidth: StyleSheet.hairlineWidth,
    },
    footerBtn: { padding: 8 },
    applyBtn: {
      paddingHorizontal: 20,
      paddingVertical: 12,
      borderRadius: 10,
    },
  });
}