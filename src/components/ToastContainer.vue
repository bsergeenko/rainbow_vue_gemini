<template>
  <div
    v-if="notificationStore.items.length > 0"
    class="toast-stack"
    aria-live="polite"
    aria-atomic="false"
  >
    <div
      v-for="item in notificationStore.items"
      :key="item.id"
      class="toast"
      :class="`toast-${item.type}`"
      role="status"
    >
      <span class="toast-message">{{ item.message }}</span>
      <button
        type="button"
        class="toast-close"
        aria-label="Hinweis schließen"
        @click="dismissNotification(item.id)"
      >
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup>
import { notificationStore, dismissNotification } from '../stores/notifications';
</script>

<style scoped>
.toast-stack {
  position: fixed;
  top: 1.25rem;
  right: 1.25rem;
  z-index: 1100;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  max-width: min(420px, calc(100vw - 2rem));
}

.toast {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.85rem;
  padding: 0.9rem 1rem;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-light);
  box-shadow: var(--shadow-md);
  font-size: 0.93rem;
  font-weight: 500;
  line-height: 1.4;
}

.toast-success {
  background-color: var(--success-bg);
  border-color: var(--success-border);
  color: var(--success-ink);
}

.toast-error {
  background-color: var(--error-bg);
  border-color: var(--error-border);
  color: var(--error-ink);
}

.toast-info {
  background-color: var(--info-bg);
  border-color: var(--info-border);
  color: var(--info-ink);
}

.toast-close {
  background: transparent;
  border: none;
  padding: 0.15rem;
  border-radius: 4px;
  color: inherit;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  opacity: 0.8;
}

.toast-close:hover {
  opacity: 1;
  background-color: rgba(0, 0, 0, 0.06);
}
</style>
