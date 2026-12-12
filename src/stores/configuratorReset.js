import { ref } from 'vue';

export const configuratorResetCounter = ref(0);

export function triggerConfiguratorReset() {
  configuratorResetCounter.value += 1;
}
