<template>
  <header class="shop-header">
    <div class="rainbow-accent-line" aria-hidden="true"></div>
    <div class="container header-inner">
      <RouterLink to="/" class="brand-logo" aria-label="Rainbow.design Startseite" @click="closeAll">
        <img :src="assetUrl('/assets/logo.svg')" alt="Rainbow.design" class="brand-logo-img" />
      </RouterLink>

      <nav class="desktop-nav" aria-label="Hauptnavigation">
        <RouterLink to="/kategorie/women" class="nav-link" active-class="is-active">Damen</RouterLink>
        <RouterLink to="/kategorie/men" class="nav-link" active-class="is-active">Herren</RouterLink>
        <RouterLink to="/kategorie/kids" class="nav-link" active-class="is-active">Kinder</RouterLink>
        <RouterLink to="/kategorie/dogs" class="nav-link" active-class="is-active">Hunde</RouterLink>
        <RouterLink
          to="/dein-design"
          class="nav-link"
          active-class="is-active"
          @click="handleConfiguratorClick"
        >
          Dein Design
        </RouterLink>
        <a href="/#ueber-uns" class="nav-link" @click.prevent="goToAbout">Über uns</a>
        <RouterLink to="/kontakt" class="nav-link" active-class="is-active">Kontakt</RouterLink>
      </nav>

      <div class="header-actions">
        <button
          type="button"
          class="icon-btn"
          :class="{ 'is-active': searchOpen }"
          data-search-toggle
          :aria-expanded="String(searchOpen)"
          aria-label="Suche öffnen"
          @click="toggleSearch"
        >
          <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        </button>

        <RouterLink
          :to="accountTarget"
          class="icon-btn"
          :class="{ 'is-active': isAccountActive }"
          :aria-label="isLoggedIn ? 'Benutzerkonto' : 'Anmelden'"
          @click="closeAll"
        >
          <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
          </svg>
        </RouterLink>

        <RouterLink
          :to="isLoggedIn ? '/wunschliste' : '/login'"
          class="icon-btn"
          :class="{ 'is-active': route.name === 'wishlist' }"
          aria-label="Wunschliste"
          @click="closeAll"
        >
          <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 20.4 4.7 13.4a4.8 4.8 0 0 1 6.8-6.8L12 7.2l.5-.6a4.8 4.8 0 0 1 6.8 6.8L12 20.4Z" />
          </svg>
        </RouterLink>

        <RouterLink
          to="/warenkorb"
          class="icon-btn cart-btn"
          :class="{ 'is-active': route.name === 'cart' }"
          aria-label="Warenkorb"
          @click="closeAll"
        >
          <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <path d="M6 7h12l-1.2 12.2a1.5 1.5 0 0 1-1.5 1.3H8.7a1.5 1.5 0 0 1-1.5-1.3L6 7Z" />
            <path d="M9 7V5.5a3 3 0 0 1 6 0V7" />
          </svg>
          <span v-if="cartTotalCount > 0" class="cart-badge" aria-label="Artikel im Warenkorb">
            {{ cartTotalCount }}
          </span>
        </RouterLink>

        <button
          type="button"
          class="icon-btn mobile-menu-btn"
          :aria-expanded="String(mobileMenuOpen)"
          aria-label="Menü öffnen"
          @click="toggleMobileMenu"
        >
          <svg v-if="!mobileMenuOpen" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
          <svg v-else viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>

    <nav v-if="mobileMenuOpen" class="mobile-nav" aria-label="Mobile Navigation">
      <div class="container mobile-nav-list">
        <RouterLink to="/kategorie/women" class="mobile-nav-link" active-class="is-active" @click="closeAll">Damen</RouterLink>
        <RouterLink to="/kategorie/men" class="mobile-nav-link" active-class="is-active" @click="closeAll">Herren</RouterLink>
        <RouterLink to="/kategorie/kids" class="mobile-nav-link" active-class="is-active" @click="closeAll">Kinder</RouterLink>
        <RouterLink to="/kategorie/dogs" class="mobile-nav-link" active-class="is-active" @click="closeAll">Hunde</RouterLink>
        <RouterLink
          to="/dein-design"
          class="mobile-nav-link"
          active-class="is-active"
          @click="handleMobileConfiguratorClick"
        >
          Dein Design
        </RouterLink>
        <a href="/#ueber-uns" class="mobile-nav-link" @click.prevent="goToAbout">Über uns</a>
        <RouterLink to="/kontakt" class="mobile-nav-link" active-class="is-active" @click="closeAll">Kontakt</RouterLink>
      </div>
    </nav>

    <SearchBar v-if="searchOpen" @close="searchOpen = false" />
  </header>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { assetUrl } from '../api/client';
import { isLoggedIn, isAdmin } from '../stores/auth';
import { cartTotalCount } from '../stores/cart';
import { triggerConfiguratorReset } from '../stores/configuratorReset';
import SearchBar from './SearchBar.vue';

const route = useRoute();
const router = useRouter();

const searchOpen = ref(false);
const mobileMenuOpen = ref(false);

const accountTarget = computed(() => {
  if (!isLoggedIn.value) return '/login';
  if (isAdmin.value) return '/admin';
  return '/konto';
});

const isAccountActive = computed(() =>
  ['account', 'login', 'register'].includes(route.name)
);

function toggleSearch() {
  searchOpen.value = !searchOpen.value;
  if (searchOpen.value) {
    mobileMenuOpen.value = false;
  }
}

function toggleMobileMenu() {
  mobileMenuOpen.value = !mobileMenuOpen.value;
  if (mobileMenuOpen.value) {
    searchOpen.value = false;
  }
}

function closeAll() {
  searchOpen.value = false;
  mobileMenuOpen.value = false;
}

function handleConfiguratorClick() {
  triggerConfiguratorReset();
  closeAll();
}

function handleMobileConfiguratorClick() {
  triggerConfiguratorReset();
  closeAll();
}

async function goToAbout() {
  closeAll();
  if (route.path === '/') {
    await nextTick();
    document.getElementById('ueber-uns')?.scrollIntoView({ behavior: 'smooth' });
  } else {
    await router.push({ path: '/', hash: '#ueber-uns' });
  }
}

watch(
  () => route.fullPath,
  () => {
    mobileMenuOpen.value = false;
  }
);
</script>

<style scoped>
.shop-header {
  position: sticky;
  top: 0;
  z-index: 900;
  background-color: var(--bg-surface);
  border-bottom: 1px solid var(--border-light);
}

.rainbow-accent-line {
  height: 3px;
  background: var(--rainbow-gradient);
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.25rem;
  min-height: var(--header-height);
}

.brand-logo {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  padding: 0.25rem 0;
}

.brand-logo-img {
  height: 46px;
  width: auto;
  object-fit: contain;
}

.desktop-nav {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.nav-link {
  padding: 0.5rem 0.8rem;
  border-radius: var(--radius-sm);
  font-size: 0.95rem;
  font-weight: 500;
  color: var(--ink-primary);
  white-space: nowrap;
  transition: background-color var(--transition-fast), color var(--transition-fast);
}

.nav-link:hover {
  background-color: var(--bg-subtle);
  color: var(--accent);
}

.nav-link.is-active {
  background-color: var(--accent-soft);
  color: var(--accent);
  font-weight: 600;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  flex-shrink: 0;
}

.icon-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border: none;
  border-radius: var(--radius-sm);
  background-color: transparent;
  color: var(--ink-primary);
  transition: background-color var(--transition-fast), color var(--transition-fast);
}

.icon-btn:hover {
  background-color: var(--bg-subtle);
  color: var(--accent);
}

.icon-btn.is-active {
  background-color: var(--accent-soft);
  color: var(--accent);
}

.cart-badge {
  position: absolute;
  top: 4px;
  right: 3px;
  min-width: 19px;
  height: 19px;
  padding: 0 5px;
  border-radius: var(--radius-pill);
  background-color: var(--accent-warm);
  color: #ffffff;
  font-size: 0.72rem;
  font-weight: 700;
  line-height: 19px;
  text-align: center;
}

.mobile-menu-btn {
  display: none;
}

.mobile-nav {
  display: none;
  border-top: 1px solid var(--border-light);
  background-color: var(--bg-surface);
  padding: 0.75rem 0 1rem;
}

.mobile-nav-list {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.mobile-nav-link {
  padding: 0.7rem 0.9rem;
  border-radius: var(--radius-sm);
  font-weight: 500;
  color: var(--ink-primary);
}

.mobile-nav-link:hover,
.mobile-nav-link.is-active {
  background-color: var(--accent-soft);
  color: var(--accent);
  font-weight: 600;
}

@media (max-width: 980px) {
  .desktop-nav {
    display: none;
  }

  .mobile-menu-btn {
    display: inline-flex;
  }

  .mobile-nav {
    display: block;
  }
}

@media (max-width: 480px) {
  .brand-logo-img {
    height: 38px;
  }

  .icon-btn {
    width: 38px;
    height: 38px;
  }
}
</style>
