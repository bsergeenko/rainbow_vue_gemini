<template>
  <div
    v-if="open"
    class="dialog-backdrop"
    role="dialog"
    aria-modal="true"
    :aria-labelledby="titleId"
    @click.self="$emit('cancel')"
    @keydown.esc="$emit('cancel')"
  >
    <div class="dialog-box card" ref="boxRef" tabindex="-1">
      <h2 :id="titleId" class="dialog-title">{{ title }}</h2>
      <p class="dialog-message">{{ message }}</p>
      <div class="dialog-actions">
        <button
          type="button"
          class="btn btn-secondary"
          :disabled="loading"
          @click="$emit('cancel')"
        >
          {{ cancelText }}
        </button>
        <button
          type="button"
          class="btn"
          :class="danger ? 'btn-danger' : 'btn-primary'"
          :disabled="loading"
          @click="$emit('confirm')"
        >
          {{ loading ? 'Wird ausgeführt …' : confirmText }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue';

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, required: true },
  message: { type: String, required: true },
  confirmText: { type: String, default: 'Bestätigen' },
  cancelText: { type: String, default: 'Abbrechen' },
  danger: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
});

defineEmits(['confirm', 'cancel']);

const boxRef = ref(null);
const titleId = `dialog-title-${Math.random().toString(36).slice(2, 8)}`;

watch(
  () => props.open,
  async (val) => {
    if (val) {
      await nextTick();
      boxRef.value?.focus();
    }
  }
);
</script>

<style scoped>
.dialog-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1050;
  background-color: rgba(27, 27, 31, 0.52);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.dialog-box {
  width: 100%;
  max-width: 460px;
  padding: 1.6rem;
  box-shadow: var(--shadow-lg);
}

.dialog-title {
  margin: 0 0 0.65rem;
  font-size: 1.2rem;
  font-weight: 700;
}

.dialog-message {
  margin: 0 0 1.4rem;
  color: var(--ink-secondary);
  line-height: 1.55;
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  flex-wrap: wrap;
}
</style>
