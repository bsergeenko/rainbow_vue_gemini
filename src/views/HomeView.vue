<template>
  <div class="home-page">
    <!-- Hero / Slogan (3.1) -->
    <section class="hero-section">
      <div class="container hero-inner">
        <span class="hero-kicker">Handgefertigte Regenmäntel</span>
        <h1 class="hero-slogan">Rainbow Design bringt Farbe in Regentage</h1>
        <div class="hero-rainbow-bar" aria-hidden="true"></div>
      </div>
    </section>

    <!-- Kategorienbereich (3.2) -->
    <section class="home-section" aria-labelledby="categories-heading">
      <div class="container">
        <h2 id="categories-heading" class="sr-only">Produktkategorien</h2>
        <div class="category-grid">
          <RouterLink
            v-for="cat in categories"
            :key="cat.slug"
            :to="`/kategorie/${cat.slug}`"
            class="category-card"
          >
            <img
              :src="assetUrl(cat.image)"
              :alt="cat.label"
              class="category-card-img"
            />
            <div class="category-card-overlay">
              <span class="category-card-title">{{ cat.label }}</span>
            </div>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- Dein Design-Bereich (3.3) -->
    <section class="home-section design-showcase" aria-labelledby="dein-design-heading">
      <div class="container">
        <div class="design-showcase-header">
          <h2 id="dein-design-heading" class="section-heading">
            Dein Regenmantel, dein Design.
          </h2>
          <p class="design-showcase-text">
            Finde dein Lieblingsmotiv und mach deinen Regenmantel einzigartig.
          </p>
        </div>

        <div class="featured-motifs-grid">
          <RouterLink
            v-for="motif in featuredMotifs"
            :key="motif.id"
            :to="{ name: 'configurator', query: { designId: motif.id } }"
            class="motif-preview-card card"
            :aria-label="`${motif.label} auswählen und Regenmantel gestalten`"
          >
            <div class="motif-preview-media">
              <img
                :src="assetUrl(motif.image)"
                :alt="motif.label"
                class="motif-preview-img"
                loading="lazy"
              />
            </div>
            <div class="motif-preview-caption">
              <span>{{ motif.label }}</span>
              <span class="motif-preview-cta">Auswählen</span>
            </div>
          </RouterLink>
        </div>

        <div class="design-showcase-action">
          <RouterLink
            to="/dein-design"
            class="btn btn-primary btn-lg"
            @click="triggerConfiguratorReset"
          >
            Dein Design gestalten
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- Über uns (3.4) -->
    <section id="ueber-uns" class="home-section about-section" aria-labelledby="about-heading">
      <div class="container">
        <div class="about-card card">
          <h2 id="about-heading" class="section-heading">Über uns</h2>
          <p class="about-text">
            Rainbow.design steht für handgefertigte Regenmäntel mit individuellen Details. Farben, Rückenmotive und liebevoll gestaltete Taschen machen jedes Stück besonders.
          </p>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { onMounted, nextTick } from 'vue';
import { useRoute } from 'vue-router';
import { assetUrl } from '../api/client';
import { triggerConfiguratorReset } from '../stores/configuratorReset';

const route = useRoute();

const categories = [
  { slug: 'women', label: 'Damen', image: '/assets/home/women.jpg' },
  { slug: 'men', label: 'Herren', image: '/assets/home/men.jpg' },
  { slug: 'kids', label: 'Kinder', image: '/assets/home/kids.jpg' },
  { slug: 'dogs', label: 'Hunde', image: '/assets/home/dogs.jpg' },
];

const featuredMotifs = [
  { id: 'adult-design-01', label: 'Motiv 1', image: '/assets/designs/adult/designe01.jpg' },
  { id: 'adult-design-02', label: 'Motiv 2', image: '/assets/designs/adult/designe02.jpg' },
  { id: 'adult-design-03', label: 'Motiv 3', image: '/assets/designs/adult/designe03.jpg' },
  { id: 'adult-design-04', label: 'Motiv 4', image: '/assets/designs/adult/designe04.jpg' },
];

onMounted(async () => {
  if (route.hash === '#ueber-uns') {
    await nextTick();
    document.getElementById('ueber-uns')?.scrollIntoView({ behavior: 'smooth' });
  }
});
</script>

<style scoped>
.hero-section {
  background-color: var(--bg-surface);
  border-bottom: 1px solid var(--border-light);
  padding: clamp(2.5rem, 5vw, 4rem) 0;
  text-align: center;
}

.hero-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.85rem;
}

.hero-kicker {
  font-size: 0.84rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--ink-secondary);
}

.hero-slogan {
  margin: 0;
  font-size: clamp(1.85rem, 4.2vw, 3rem);
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.025em;
  max-width: 22ch;
  color: var(--ink-primary);
}

.hero-rainbow-bar {
  width: 96px;
  height: 4px;
  border-radius: var(--radius-pill);
  background: var(--rainbow-gradient);
  margin-top: 0.35rem;
}

.home-section {
  padding: clamp(2.25rem, 4vw, 3.5rem) 0;
}

/* Kategorien-Karten (3.2, 18.3, 18.6) */
.category-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1.25rem;
}

.category-card {
  position: relative;
  display: block;
  aspect-ratio: 3 / 4;
  border-radius: var(--radius-lg);
  overflow: hidden;
  background-color: var(--bg-subtle);
  box-shadow: var(--shadow-sm);
  transition: transform var(--transition-base), box-shadow var(--transition-base);
}

.category-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-md);
}

.category-card-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 18%;
  transition: transform 420ms ease;
}

.category-card:hover .category-card-img {
  transform: scale(1.04);
}

.category-card-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: flex-end;
  padding: 1.4rem;
  background: linear-gradient(
    to top,
    rgba(16, 17, 22, 0.78) 0%,
    rgba(16, 17, 22, 0.32) 38%,
    rgba(16, 17, 22, 0) 68%
  );
}

.category-card-title {
  color: #ffffff;
  font-size: clamp(1.25rem, 2vw, 1.5rem);
  font-weight: 700;
  letter-spacing: -0.01em;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
}

/* Dein Design Bereich (3.3) */
.design-showcase {
  background-color: var(--bg-surface);
  border-top: 1px solid var(--border-light);
  border-bottom: 1px solid var(--border-light);
}

.design-showcase-header {
  text-align: center;
  max-width: 640px;
  margin: 0 auto 2rem;
}

.design-showcase-text {
  margin: 0;
  font-size: 1.05rem;
  color: var(--ink-secondary);
}

.featured-motifs-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1.25rem;
}

.motif-preview-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: transform var(--transition-base), box-shadow var(--transition-base),
    border-color var(--transition-base);
}

.motif-preview-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-md);
  border-color: var(--accent);
}

.motif-preview-media {
  aspect-ratio: 3 / 4;
  background-color: var(--bg-subtle);
  padding: 0.6rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.motif-preview-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.motif-preview-caption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.85rem 1rem;
  font-size: 0.92rem;
  font-weight: 600;
  border-top: 1px solid var(--border-light);
}

.motif-preview-cta {
  color: var(--accent);
  font-size: 0.86rem;
}

.design-showcase-action {
  margin-top: 2rem;
  text-align: center;
}

/* Über uns (3.4) */
.about-section {
  scroll-margin-top: calc(var(--header-height) + 1.5rem);
}

.about-card {
  max-width: 820px;
  margin: 0 auto;
  padding: clamp(1.75rem, 4vw, 3rem);
  text-align: center;
}

.about-text {
  margin: 0;
  font-size: 1.08rem;
  line-height: 1.7;
  color: var(--ink-secondary);
}

@media (max-width: 960px) {
  .category-grid,
  .featured-motifs-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 480px) {
  .category-grid,
  .featured-motifs-grid {
    gap: 0.85rem;
  }

  .category-card-overlay {
    padding: 1rem;
  }
}
</style>
