import { Image } from 'expo-image';

import type { ProductKind } from '@/data/types';
import { productImages } from '@/theme/images';

/** 3D product object (Fluent Emoji 3D). */
export function ProductImage({ kind, size, testID }: { kind: ProductKind; size: number; testID?: string }) {
  return (
    <Image testID={testID} source={productImages[kind]} contentFit="contain" style={{ width: size, height: size }} accessible={false} />
  );
}
