import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { PillButton, Screen } from '@/components';
import { useAppState } from '@/state/app-state';

import { ConnectStep } from './ConnectStep';
import { NotesStep } from './NotesStep';
import { PinStep } from './PinStep';
import { StepHeader } from './StepHeader';

const STEPS = [ConnectStep, NotesStep, PinStep] as const;

/**
 * First run (S7): connect order history, add notes, pin Home and Office.
 * Skip and Start walking only call completeOnboarding(); the root Stack.Protected guard
 * then moves the user to Today (C1), so no router call is needed here.
 */
export default function OnboardingScreen() {
  const { completeOnboarding } = useAppState();
  const [step, setStep] = useState(0);
  const Step = STEPS[step];
  const last = step === STEPS.length - 1;

  return (
    <Screen edgeBottom>
      <StepHeader step={step} total={STEPS.length} onSkip={completeOnboarding} />
      <Step />
      <View style={styles.spacer} />
      <PillButton label={last ? 'Start walking' : 'Continue'} onPress={last ? completeOnboarding : () => setStep(step + 1)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Pushes the button to the bottom when the step is short; keeps 32px above it when it scrolls.
  spacer: { flexGrow: 1, minHeight: 32 },
});
