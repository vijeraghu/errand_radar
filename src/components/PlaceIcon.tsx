import { Image } from 'expo-image';

import { placeImages, type PlaceImageName } from '@/theme/images';

/** 3D place object: shop, home, office, pin, check, bags. */
export function PlaceIcon({ name, size, testID }: { name: PlaceImageName; size: number; testID?: string }) {
  return (
    <Image testID={testID} source={placeImages[name]} contentFit="contain" style={{ width: size, height: size }} accessible={false} />
  );
}
