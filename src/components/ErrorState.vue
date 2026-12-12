<template>
  <div class="error-state alert alert-error" role="alert">
    <p class="error-state-message">{{ message }}</p>
    <button
      v-if="showRetry"
      type="button"
      class="btn btn-secondary btn-sm"
      @click="$emit('retry')"
    >
      Erneut versuchen
    </button>
  </div>
</template>

<script setup>
defineProps({
  message: {
    type: String,
    default: 'Daten konnten nicht geladen werden. Bitte versuche es erneut.',
  },
  showRetry: {
    type: Boolean,
    default: true,
  },
});

defineEmits(['retry']);
</script>

<style scoped>
.error-state {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin: 1.5rem 0;
}

.error-state-message {
  margin: 0;
  font-weight: 500;
}
</style>
