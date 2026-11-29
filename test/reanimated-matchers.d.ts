// Types for the matchers that react-native-reanimated's setUpTests() registers (jest.setup.ts).
// Reanimated declares them only in its native-only jestUtils d.ts, which TypeScript doesn't load here.
declare global {
  namespace jest {
    // Type parameters must match @types/jest's `Matchers<R, T = {}>` for the interfaces to merge.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-object-type
    interface Matchers<R, T = {}> {
      toHaveAnimatedStyle(
        style: Record<string, unknown>[] | Record<string, unknown>,
        config?: { shouldMatchAllProps?: boolean },
      ): R;
      toHaveAnimatedProps(props: Record<string, unknown>): R;
    }
  }
}

export {};
