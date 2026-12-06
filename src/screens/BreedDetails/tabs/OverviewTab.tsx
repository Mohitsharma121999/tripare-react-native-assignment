import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { ThemeColors } from '../../../constants/colors';
import type { Breed } from '../../../types/breed';
import {
  formatHeightRange,
  formatLifeSpan,
  formatWeightRange,
} from '../../../utils/formatters';

type Props = {
  breed: Breed;
  groupName: string;
  colors: ThemeColors;
};

export function OverviewTab({ breed, groupName, colors }: Props) {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={[styles.body, { color: colors.text }]}>{breed.description}</Text>

      <Section title="Basics" colors={colors}>
        <Row label="Group" value={groupName} colors={colors} />
        <Row
          label="Life span"
          value={formatLifeSpan(breed.life.min, breed.life.max)}
          colors={colors}
        />
        <Row
          label="Hypoallergenic"
          value={breed.hypoallergenic ? 'Yes' : 'No'}
          colors={colors}
        />
      </Section>

      <Section title="Male" colors={colors}>
        <Row
          label="Weight"
          value={formatWeightRange(breed.male_weight.min, breed.male_weight.max)}
          colors={colors}
        />
        <Row
          label="Height"
          value={formatHeightRange(breed.male_height.min, breed.male_height.max)}
          colors={colors}
        />
      </Section>

      <Section title="Female" colors={colors}>
        <Row
          label="Weight"
          value={formatWeightRange(breed.female_weight.min, breed.female_weight.max)}
          colors={colors}
        />
        <Row
          label="Height"
          value={formatHeightRange(breed.female_height.min, breed.female_height.max)}
          colors={colors}
        />
      </Section>

      <Section title="Origin" colors={colors}>
        <Row label="Country" value={breed.origin.country} colors={colors} />
        <Row label="Region" value={breed.origin.region} colors={colors} />
        <Row label="Era" value={breed.origin.era} colors={colors} />
      </Section>

      {breed.other_names.length > 0 ? (
        <Section title="Other names" colors={colors}>
          <Text style={{ color: colors.textSecondary }}>{breed.other_names.join(', ')}</Text>
        </Section>
      ) : null}

      {breed.recognized_by.length > 0 ? (
        <Section title="Recognized by" colors={colors}>
          <Text style={{ color: colors.textSecondary }}>{breed.recognized_by.join(', ')}</Text>
        </Section>
      ) : null}
    </ScrollView>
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
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
      {children}
    </View>
  );
}

function Row({
  label,
  value,
  colors,
}: {
  label: string;
  value: string;
  colors: ThemeColors;
}) {
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, { color: colors.textSecondary }]}>{label}</Text>
      <Text style={[styles.rowValue, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32 },
  body: { fontSize: 15, lineHeight: 22, marginBottom: 16 },
  section: { marginBottom: 18 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
    gap: 12,
  },
  rowLabel: { flex: 1, fontSize: 14 },
  rowValue: { flex: 1, fontSize: 14, textAlign: 'right', fontWeight: '500' },
});