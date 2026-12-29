export type SetupStep = 'bot' | 'timezone';

interface SetupState {
  connected: boolean;
  timezone: string | null;
  offsetMinutes: number;
  deviceOffsetMinutes: number;
  timezoneDismissed: boolean;
}

/** Что осталось настроить. Язык и согласие спрашивает бот и гейт приложения. */
export function pendingSteps(state: SetupState): SetupStep[] {
  const steps: SetupStep[] = [];
  if (!state.connected) steps.push('bot');
  // ручное смещение, совпадающее с устройством, — пояс уже настроен
  if (
    !state.timezoneDismissed &&
    !state.timezone &&
    state.offsetMinutes !== state.deviceOffsetMinutes
  ) {
    steps.push('timezone');
  }
  return steps;
}
