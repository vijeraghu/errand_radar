import { productImages, placeImages } from '@/theme/images';

test('every product kind and place has an image', () => {
  for (const k of ['drink', 'milk', 'eggs', 'bread', 'battery', 'soap', 'snack', 'shampoo', 'other'] as const) expect(productImages[k]).toBeTruthy();
  for (const k of ['shop', 'home', 'office', 'gym', 'pin', 'check', 'bags'] as const) expect(placeImages[k]).toBeTruthy();
});
