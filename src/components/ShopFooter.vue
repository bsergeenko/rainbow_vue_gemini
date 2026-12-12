<template>
  <footer class="shop-footer">
    <div class="container footer-inner">
      <div class="footer-brand">
        <RouterLink to="/" class="footer-logo" aria-label="Rainbow.design Startseite">
          <img :src="assetUrl('/assets/logo.svg')" alt="Rainbow.design" class="footer-logo-img" />
        </RouterLink>
      </div>

      <nav class="footer-nav" aria-label="Footer-Navigation">
        <RouterLink to="/kategorie/women" class="footer-link">Damen</RouterLink>
        <RouterLink to="/kategorie/men" class="footer-link">Herren</RouterLink>
        <RouterLink to="/kategorie/kids" class="footer-link">Kinder</RouterLink>
        <RouterLink to="/kategorie/dogs" class="footer-link">Hunde</RouterLink>
        <RouterLink to="/dein-design" class="footer-link" @click="triggerConfiguratorReset">
          Dein Design
        </RouterLink>
        <a href="/#ueber-uns" class="footer-link" @click.prevent="goToAbout">Über uns</a>
        <RouterLink to="/kontakt" class="footer-link">Kontakt</RouterLink>
      </nav>

      <div class="footer-social">
        <a
          :href="SOCIAL_LINKS.instagram"
          target="_blank"
          rel="noopener noreferrer"
          class="social-link"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
          </svg>
          Instagram
        </a>
        <a
          :href="SOCIAL_LINKS.facebook"
          target="_blank"
          rel="noopener noreferrer"
          class="social-link"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M15 3h-2.5A4.5 4.5 0 0 0 8 7.5V10H5.5v3.5H8V21h3.8v-7.5h2.9L15.3 10h-3.5V7.8c0-.8.6-1.3 1.4-1.3H15V3Z" />
          </svg>
          Facebook
        </a>
      </div>
    </div>

    <div class="footer-bottom">
      <div class="container footer-bottom-inner">
        <span>© Rainbow.design</span>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { nextTick } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { assetUrl } from '../api/client';
import { SOCIAL_LINKS } from '../utils/labels';
import { triggerConfiguratorReset } from '../stores/configuratorReset';

const route = useRoute();
const router = useRouter();

async function goToAbout() {
  if (route.path === '/') {
    await nextTick();
    document.getElementById('ueber-uns')?.scrollIntoView({ behavior: 'smooth' });
  } else {
    await router.push({ path: '/', hash: '#ueber-uns' });
  }
}
</script>

<style scoped>
.shop-footer {
  margin-top: auto;
  background-color: var(--bg-surface);
  border-top: 1px solid var(--border-light);
}

.footer-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem 2rem;
  padding: 2.25rem 1.25rem;
}

.footer-logo {
  display: inline-flex;
  align-items: center;
}

.footer-logo-img {
  height: 44px;
  width: auto;
  object-fit: contain;
}

.footer-nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem 1.25rem;
}

.footer-link {
  font-size: 0.94rem;
  font-weight: 500;
  color: var(--ink-secondary);
  padding: 0.25rem 0;
  transition: color var(--transition-fast);
}

.footer-link:hover {
  color: var(--accent);
}

.footer-social {
  display: flex;
  align-items: center;
  gap: 0.9rem;
}

.social-link {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.45rem 0.85rem;
  border-radius: var(--radius-pill);
  border: 1px solid var(--border-light);
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--ink-primary);
  transition: background-color var(--transition-fast), border-color var(--transition-fast);
}

.social-link:hover {
  background-color: var(--bg-subtle);
  border-color: var(--border-strong);
}

.footer-bottom {
  border-top: 1px solid var(--border-light);
  background-color: var(--bg-page);
}

.footer-bottom-inner {
  padding: 0.95rem 1.25rem;
  font-size: 0.88rem;
  color: var(--ink-secondary);
  text-align: center;
}

@media (max-width: 720px) {
  .footer-inner {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
