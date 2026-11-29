import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components';

/** A step's 96px 3D object, headline and muted line. */
export function StepIntro({ icon, title, body }: { icon: ReactNode; title: string; body: string }) {
  return (
    <View style={styles.intro}>
      {icon}
      <AppText variant="headline" accessibilityRole="header" style={styles.title}>
        {title}
      </AppText>
      <AppText variant="muted" style={styles.body}>
        {body}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  intro: { marginTop: 32 },
  title: { marginTop: 20 },
  body: { marginTop: 8 },
});
