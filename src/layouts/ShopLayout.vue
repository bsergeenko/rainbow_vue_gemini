<template>
  <div class="shop-shell">
    <ShopNavbar />
    <main class="shop-main">
      <RouterView />
    </main>
    <ShopFooter />
  </div>
</template>

<script setup>
import ShopNavbar from '../components/ShopNavbar.vue';
import ShopFooter from '../components/ShopFooter.vue';
</script>

<style scoped>
.shop-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.shop-main {
  flex: 1;
}
</style>
