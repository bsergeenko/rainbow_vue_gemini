<template>
  <section class="page-section">
    <div class="container">
      <div class="not-found-box card">
        <span class="not-found-code">404</span>
        <h1 class="page-title">Seite nicht gefunden</h1>
        <p class="not-found-text">
          Die angeforderte Seite oder das gesuchte Produkt existiert leider nicht.
        </p>
        <RouterLink to="/" class="btn btn-primary btn-lg">
          Zur Startseite
        </RouterLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.not-found-box {
  max-width: 560px;
  margin: 2rem auto;
  padding: 3rem 1.75rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.not-found-code {
  font-size: 3.25rem;
  font-weight: 800;
  line-height: 1;
  color: var(--accent);
}

.not-found-text {
  margin: 0 0 0.75rem;
  color: var(--ink-secondary);
}
</style>
