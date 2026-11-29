import { StyleSheet } from 'react-native';

import { AppText, Card, PlaceIcon, Screen, SectionLabel, TopBar } from '@/components';
import { FLUENT_EMOJI_MIT, FONTS_NOTICE } from '@/data/licenses';
import { space } from '@/theme/tokens';

/** About & licences: the MIT notice for the 3D images (R7) and the font licence. */
export default function AboutScreen() {
  return (
    <Screen edgeBottom>
      <TopBar />
      <PlaceIcon name="bags" size={64} />
      <AppText variant="headline" accessibilityRole="header" style={styles.name}>
        Errand Radar
      </AppText>
      <AppText variant="small" style={styles.version}>
        Version 1.0.0 · milestone 1 (sample data)
      </AppText>

      <SectionLabel>3D images</SectionLabel>
      <AppText>
        3D objects are Fluent Emoji by Microsoft, packaged as @lobehub/fluent-emoji-3d. Used under the MIT licence:
      </AppText>
      <Card level="flat" testID="mit-card" style={styles.licenceCard}>
        <AppText variant="small" testID="mit-licence" selectable>
          {FLUENT_EMOJI_MIT}
        </AppText>
      </Card>

      <SectionLabel>Fonts</SectionLabel>
      <AppText>{FONTS_NOTICE}</AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  name: { marginTop: space.md },
  version: { marginTop: space.xs },
  licenceCard: { marginTop: space.md },
});
