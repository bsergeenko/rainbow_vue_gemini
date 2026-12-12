import { reactive } from 'vue';

let nextId = 1;
const timers = new Map();

export const notificationStore = reactive({
  items: [],
});

export function notify(message, type = 'success', duration = 4500) {
  const id = nextId++;
  notificationStore.items.push({ id, message, type });
  if (duration > 0) {
    const timer = setTimeout(() => {
      dismissNotification(id);
    }, duration);
    timers.set(id, timer);
  }
  return id;
}

export function dismissNotification(id) {
  const timer = timers.get(id);
  if (timer) {
    clearTimeout(timer);
    timers.delete(id);
  }
  const index = notificationStore.items.findIndex((item) => item.id === id);
  if (index !== -1) {
    notificationStore.items.splice(index, 1);
  }
}

export function clearNotifications() {
  for (const timer of timers.values()) {
    clearTimeout(timer);
  }
  timers.clear();
  notificationStore.items.splice(0, notificationStore.items.length);
}
