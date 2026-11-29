// Jest setup (config file). Reanimated 4 + react-native-worklets need setUpTests()
// together with the "react-native-reanimated/jest/resolver" resolver in package.json.
// expo-haptics is already mocked by jest-expo, so it is not mocked here.
import { setUpTests } from 'react-native-reanimated';

setUpTests();

jest.mock('expo-font', () => ({
  ...jest.requireActual('expo-font'),
  useFonts: () => [true, null],
}));
