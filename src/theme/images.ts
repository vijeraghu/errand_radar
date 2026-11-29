import type { ProductKind } from '@/data/types';

// 3D Fluent Emoji (MIT) copied by scripts/copy-product-images.js into assets/products/<codepoint>.webp.
export const productImages: Record<ProductKind, number> = {
  drink: require('@/assets/products/1f964.webp'),
  milk: require('@/assets/products/1f95b.webp'),
  eggs: require('@/assets/products/1f95a.webp'),
  bread: require('@/assets/products/1f35e.webp'),
  battery: require('@/assets/products/1f50b.webp'),
  soap: require('@/assets/products/1f9fc.webp'),
  snack: require('@/assets/products/1f37f.webp'),
  shampoo: require('@/assets/products/1f9f4.webp'),
  other: require('@/assets/products/1f6cd-fe0f.webp'),
};

export type PlaceImageName = 'shop' | 'home' | 'office' | 'gym' | 'pin' | 'check' | 'bags';
export const placeImages: Record<PlaceImageName, number> = {
  shop: require('@/assets/products/1f3ea.webp'),
  home: require('@/assets/products/1f3e0.webp'),
  office: require('@/assets/products/1f3e2.webp'),
  gym: require('@/assets/products/1f3cb-fe0f.webp'),
  pin: require('@/assets/products/1f4cd.webp'),
  check: require('@/assets/products/2705.webp'),
  bags: require('@/assets/products/1f6cd-fe0f.webp'),
};
