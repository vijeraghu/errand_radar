import { FLUENT_EMOJI_MIT, FONTS_NOTICE } from '@/data/licenses';

test('the MIT notice for the 3D images is complete', () => {
  expect(FLUENT_EMOJI_MIT).toMatch(/^MIT License/);
  expect(FLUENT_EMOJI_MIT).toContain('Copyright (c) 2023 LobeHub');
  expect(FLUENT_EMOJI_MIT).toContain('Copyright (c) Microsoft Corporation');
  expect(FLUENT_EMOJI_MIT).toContain('Permission is hereby granted, free of charge');
  expect(FLUENT_EMOJI_MIT).toContain('The above copyright notice and this permission notice shall be included');
  expect(FLUENT_EMOJI_MIT).toContain('THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND');
});

test('the fonts notice', () => {
  expect(FONTS_NOTICE).toBe('Plus Jakarta Sans and Inter are licensed under the SIL Open Font License 1.1.');
});
