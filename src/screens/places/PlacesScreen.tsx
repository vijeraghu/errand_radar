import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Chip, PlaceIcon, Screen, SectionLabel } from '@/components';
import { dataSources, learnedRoutes, places } from '@/data/mock';
import { useAppState } from '@/state/app-state';
import { colors, space } from '@/theme/tokens';

import { AboutRow } from './AboutRow';
import { NudgeSettingsCard } from './NudgeSettingsCard';
import { Divider, RowsCard, rowStyles } from './RowsCard';

const pins = [
  { key: 'home', place: places.home },
  { key: 'office', place: places.office },
  { key: 'gym', place: places.gym },
] as const;

/** Places: the pinned places, the walks it learned, what it reads and how it nudges. */
export default function PlacesScreen() {
  const { sources } = useAppState();

  return (
    <Screen>
      <AppText variant="label">Your walk</AppText>
      <AppText variant="headline" accessibilityRole="header" style={styles.headline}>
        Places.
      </AppText>
      <AppText variant="muted" style={styles.intro}>
        Errand Radar only works on your walks between these places.
      </AppText>

      <RowsCard style={styles.firstCard}>
        {pins.map(({ key, place }, i) => (
          <Fragment key={key}>
            {i > 0 ? <Divider /> : null}
            <View testID={`place-${key}`} style={rowStyles.row}>
              <PlaceIcon name={key} size={40} />
              <View style={rowStyles.text}>
                <AppText variant="heading">{place.label}</AppText>
                {/* Privacy: the home street address is never shown here, just "Home". */}
                {key === 'home' ? null : <AppText variant="small">{place.address}</AppText>}
              </View>
              <View>
                <Chip label="Pinned" dotColor={colors.onRoute} tone="outline" />
              </View>
            </View>
          </Fragment>
        ))}
      </RowsCard>

      <SectionLabel>Routes it learned</SectionLabel>
      <RowsCard>
        {learnedRoutes.map((route, i) => (
          <Fragment key={route.id}>
            {i > 0 ? <Divider /> : null}
            <View style={rowStyles.row}>
              <View style={rowStyles.text}>
                <AppText variant="heading">{`${route.from} → ${route.to}`}</AppText>
                <AppText variant="small">{`${route.minutes} min · ${route.when} · from ${route.walks} walks`}</AppText>
              </View>
            </View>
          </Fragment>
        ))}
      </RowsCard>

      <SectionLabel>What it reads</SectionLabel>
      <RowsCard>
        {dataSources.map((source, i) => {
          // Order-history apps follow the user's switches; notes and location are always read.
          const on = (sources as Partial<Record<string, boolean>>)[source.id] ?? source.connected;
          return (
            <Fragment key={source.id}>
              {i > 0 ? <Divider /> : null}
              <View testID={`source-${source.id}`} style={rowStyles.row}>
                <View style={rowStyles.text}>
                  <AppText variant="heading">{source.name}</AppText>
                  <AppText variant="small">{source.detail}</AppText>
                </View>
                <View>
                  <Chip label={on ? 'On' : 'Off'} dotColor={on ? colors.onRoute : undefined} tone="outline" />
                </View>
              </View>
            </Fragment>
          );
        })}
      </RowsCard>

      <SectionLabel>Nudges</SectionLabel>
      <NudgeSettingsCard />

      <AboutRow style={styles.about} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  headline: { marginTop: 6 },
  intro: { marginTop: 6 },
  firstCard: { marginTop: space.xxl },
  about: { marginTop: space.xxl },
});
