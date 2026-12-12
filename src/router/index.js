import { createRouter, createWebHistory } from 'vue-router';
import { initAuth, isLoggedIn, isAdmin } from '../stores/auth';
import { clearNotifications } from '../stores/notifications';

import ShopLayout from '../layouts/ShopLayout.vue';
import AdminLayout from '../layouts/AdminLayout.vue';

import HomeView from '../views/HomeView.vue';
import CategoryView from '../views/CategoryView.vue';
import ProductDetailView from '../views/ProductDetailView.vue';
import ConfiguratorView from '../views/ConfiguratorView.vue';
import WishlistView from '../views/WishlistView.vue';
import CartView from '../views/CartView.vue';
import CheckoutView from '../views/CheckoutView.vue';
import LoginView from '../views/LoginView.vue';
import RegisterView from '../views/RegisterView.vue';
import AccountView from '../views/AccountView.vue';
import ContactView from '../views/ContactView.vue';
import NotFoundView from '../views/NotFoundView.vue';

import AdminProductsView from '../views/admin/AdminProductsView.vue';
import AdminUsersView from '../views/admin/AdminUsersView.vue';
import AdminOrdersView from '../views/admin/AdminOrdersView.vue';
import AdminOrderDetailView from '../views/admin/AdminOrderDetailView.vue';
import AdminAdminsView from '../views/admin/AdminAdminsView.vue';

const routes = [
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresAdmin: true },
    children: [
      {
        path: '',
        redirect: '/admin/produkte',
      },
      {
        path: 'produkte',
        name: 'admin-products',
        component: AdminProductsView,
      },
      {
        path: 'benutzer',
        name: 'admin-users',
        component: AdminUsersView,
      },
      {
        path: 'bestellungen',
        name: 'admin-orders',
        component: AdminOrdersView,
      },
      {
        path: 'bestellungen/:id',
        name: 'admin-order-detail',
        component: AdminOrderDetailView,
      },
      {
        path: 'administratoren',
        name: 'admin-admins',
        component: AdminAdminsView,
      },
    ],
  },
  {
    path: '/',
    component: ShopLayout,
    children: [
      {
        path: '',
        name: 'home',
        component: HomeView,
      },
      {
        path: 'kategorie/:category',
        name: 'category',
        component: CategoryView,
      },
      {
        path: 'produkt/:id',
        name: 'product-detail',
        component: ProductDetailView,
      },
      {
        path: 'dein-design',
        name: 'configurator',
        component: ConfiguratorView,
      },
      {
        path: 'wunschliste',
        name: 'wishlist',
        component: WishlistView,
        meta: { requiresCustomer: true },
      },
      {
        path: 'warenkorb',
        name: 'cart',
        component: CartView,
      },
      {
        path: 'checkout',
        name: 'checkout',
        component: CheckoutView,
      },
      {
        path: 'login',
        name: 'login',
        component: LoginView,
        meta: { guestOnly: true },
      },
      {
        path: 'registrieren',
        name: 'register',
        component: RegisterView,
        meta: { guestOnly: true },
      },
      {
        path: 'konto',
        name: 'account',
        component: AccountView,
        meta: { requiresCustomer: true },
      },
      {
        path: 'kontakt',
        name: 'contact',
        component: ContactView,
      },
      {
        path: ':pathMatch(.*)*',
        name: 'not-found',
        component: NotFoundView,
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, _from, savedPosition) {
    if (to.hash) {
      return { el: to.hash, behavior: 'smooth' };
    }
    if (savedPosition) {
      return savedPosition;
    }
    return { top: 0 };
  },
});

router.beforeEach(async (to, from) => {
  if (to.path !== from.path) {
    clearNotifications();
  }

  await initAuth();

  if (to.matched.some((r) => r.meta.requiresAdmin)) {
    if (!isLoggedIn.value) {
      return { name: 'login' };
    }
    if (!isAdmin.value) {
      return { name: 'home' };
    }
    return true;
  }

  // Eingeloggte Administratoren sehen ausschließlich den Adminbereich (14.2, 14.3)
  if (isAdmin.value) {
    return { name: 'admin-products' };
  }

  if (to.matched.some((r) => r.meta.requiresCustomer)) {
    if (!isLoggedIn.value) {
      return { name: 'login' };
    }
  }

  if (to.matched.some((r) => r.meta.guestOnly)) {
    if (isLoggedIn.value) {
      return { name: 'account' };
    }
  }

  return true;
});

export default router;
