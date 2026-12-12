<template>
  <div class="admin-shell">
    <aside class="admin-sidebar">
      <div class="admin-brand">
        <span class="admin-brand-title">Rainbow.design</span>
        <span class="admin-brand-sub">Adminbereich</span>
      </div>

      <div v-if="authStore.user" class="admin-user-pill">
        <div class="admin-user-name">
          {{ authStore.user.firstName }} {{ authStore.user.lastName }}
        </div>
        <div class="admin-user-role">{{ getRoleLabel(authStore.user.role) }}</div>
      </div>

      <nav class="admin-nav" aria-label="Admin-Navigation">
        <RouterLink to="/admin/produkte" class="admin-nav-link" active-class="is-active">
          Produkte
        </RouterLink>
        <RouterLink to="/admin/benutzer" class="admin-nav-link" active-class="is-active">
          Benutzer
        </RouterLink>
        <RouterLink to="/admin/bestellungen" class="admin-nav-link" active-class="is-active">
          Bestellungen
        </RouterLink>
        <RouterLink to="/admin/administratoren" class="admin-nav-link" active-class="is-active">
          Administratoren
        </RouterLink>
      </nav>

      <div class="admin-sidebar-footer">
        <button
          type="button"
          class="btn btn-secondary btn-block"
          :disabled="loggingOut"
          @click="handleLogout"
        >
          {{ loggingOut ? 'Abmeldung …' : 'Abmelden' }}
        </button>
      </div>
    </aside>

    <div class="admin-main-wrap">
      <header class="admin-mobile-bar">
        <span class="admin-mobile-title">Rainbow.design · Adminbereich</span>
        <button
          type="button"
          class="btn btn-secondary btn-sm"
          :aria-expanded="String(mobileNavOpen)"
          @click="mobileNavOpen = !mobileNavOpen"
        >
          {{ mobileNavOpen ? 'Schließen' : 'Menü' }}
        </button>
      </header>

      <nav v-if="mobileNavOpen" class="admin-mobile-nav" aria-label="Mobile Admin-Navigation">
        <RouterLink to="/admin/produkte" class="admin-nav-link" active-class="is-active" @click="mobileNavOpen = false">
          Produkte
        </RouterLink>
        <RouterLink to="/admin/benutzer" class="admin-nav-link" active-class="is-active" @click="mobileNavOpen = false">
          Benutzer
        </RouterLink>
        <RouterLink to="/admin/bestellungen" class="admin-nav-link" active-class="is-active" @click="mobileNavOpen = false">
          Bestellungen
        </RouterLink>
        <RouterLink to="/admin/administratoren" class="admin-nav-link" active-class="is-active" @click="mobileNavOpen = false">
          Administratoren
        </RouterLink>
        <button
          type="button"
          class="btn btn-secondary btn-sm admin-mobile-logout"
          :disabled="loggingOut"
          @click="handleLogout"
        >
          Abmelden
        </button>
      </nav>

      <main class="admin-main">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { authStore, logout } from '../stores/auth';
import { notify } from '../stores/notifications';
import { getRoleLabel } from '../utils/labels';

const router = useRouter();
const loggingOut = ref(false);
const mobileNavOpen = ref(false);

async function handleLogout() {
  loggingOut.value = true;
  mobileNavOpen.value = false;
  try {
    await logout();
    await router.push('/');
    notify('Du wurdest erfolgreich abgemeldet.', 'info');
  } catch (err) {
    notify(err.message || 'Abmeldung fehlgeschlagen.', 'error');
  } finally {
    loggingOut.value = false;
  }
}
</script>

<style scoped>
.admin-shell {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  background-color: var(--bg-page);
}

.admin-sidebar {
  background-color: #161b26;
  color: #f3f5f8;
  display: flex;
  flex-direction: column;
  padding: 1.5rem 1rem;
  position: sticky;
  top: 0;
  height: 100vh;
}

.admin-brand {
  padding: 0 0.5rem 1.25rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
}

.admin-brand-title {
  display: block;
  font-size: 1.2rem;
  font-weight: 800;
  letter-spacing: -0.01em;
}

.admin-brand-sub {
  display: block;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #a9b4c9;
  margin-top: 0.2rem;
}

.admin-user-pill {
  margin: 1rem 0.25rem 1.25rem;
  padding: 0.75rem 0.85rem;
  border-radius: var(--radius-sm);
  background-color: rgba(255, 255, 255, 0.07);
}

.admin-user-name {
  font-weight: 600;
  font-size: 0.94rem;
}

.admin-user-role {
  font-size: 0.8rem;
  color: #b7c2d6;
  margin-top: 0.15rem;
}

.admin-nav {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  flex: 1;
}

.admin-nav-link {
  padding: 0.72rem 0.9rem;
  border-radius: var(--radius-sm);
  color: #dce2ed;
  font-weight: 500;
  font-size: 0.95rem;
  transition: background-color var(--transition-fast), color var(--transition-fast);
}

.admin-nav-link:hover {
  background-color: rgba(255, 255, 255, 0.1);
  color: #ffffff;
}

.admin-nav-link.is-active {
  background-color: #ffffff;
  color: #161b26;
  font-weight: 700;
}

.admin-sidebar-footer {
  padding-top: 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
}

.admin-main-wrap {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.admin-mobile-bar,
.admin-mobile-nav {
  display: none;
}

.admin-main {
  padding: 2rem clamp(1.25rem, 3vw, 2.5rem);
  max-width: 1180px;
  width: 100%;
}

@media (max-width: 900px) {
  .admin-shell {
    grid-template-columns: 1fr;
  }

  .admin-sidebar {
    display: none;
  }

  .admin-mobile-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.9rem 1.25rem;
    background-color: #161b26;
    color: #ffffff;
  }

  .admin-mobile-title {
    font-weight: 700;
    font-size: 1rem;
  }

  .admin-mobile-nav {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    padding: 0.85rem 1.25rem 1.15rem;
    background-color: #1f2636;
  }

  .admin-mobile-logout {
    margin-top: 0.5rem;
    align-self: flex-start;
  }

  .admin-main {
    padding: 1.5rem 1rem 2.5rem;
  }
}
</style>
