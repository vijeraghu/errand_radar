import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppText, Card, PillButton } from '@/components';
import { useAppState } from '@/state/app-state';
import { colors, radii, space } from '@/theme/tokens';

const THUMB = 120;

/** Optional photo of the shelf. Milestone 1 only keeps it on this phone (D1). */
export function PhotoCard({ shopName, style }: { shopName: string; style?: StyleProp<ViewStyle> }) {
  const { photoUri, setPhoto } = useAppState();

  async function pickPhoto() {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (!result.canceled && result.assets[0]) setPhoto(result.assets[0].uri);
  }

  return (
    <Card testID="photo-card" style={style}>
      <AppText variant="label">Optional</AppText>
      <AppText variant="heading" style={styles.heading}>
        Add a photo for neighbours
      </AppText>
      <AppText variant="small" style={styles.help}>
        {`Help people on your route see ${shopName} has it.`}
      </AppText>
      {photoUri ? (
        <View style={styles.photoRow}>
          <Image testID="photo-thumbnail" source={{ uri: photoUri }} contentFit="cover" style={styles.thumb} accessible={false} />
          <View style={styles.photoSide}>
            <AppText variant="small">Saved on this phone. Sharing with neighbours comes in a later version.</AppText>
            <PillButton variant="quiet" label="Remove photo" onPress={() => setPhoto(null)} />
          </View>
        </View>
      ) : (
        <PillButton variant="secondary" label="Add photo" onPress={pickPhoto} style={styles.button} />
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  heading: { marginTop: space.sm },
  help: { marginTop: space.xs },
  button: { marginTop: space.lg },
  photoRow: { flexDirection: 'row', gap: space.lg, marginTop: space.lg },
  thumb: { width: THUMB, height: THUMB, borderRadius: radii.inner, backgroundColor: colors.track },
  photoSide: { flex: 1, justifyContent: 'space-between', gap: space.md },
});
