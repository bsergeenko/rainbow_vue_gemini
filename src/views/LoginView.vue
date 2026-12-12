<template>
  <section class="page-section">
    <div class="container auth-container">
      <div class="card card-body auth-card">
        <h1 class="auth-title">Anmelden</h1>
        <p class="auth-subtitle">
          Melde dich mit deiner E-Mail-Adresse und deinem Passwort an.
        </p>

        <form novalidate @submit.prevent="handleSubmit">
          <div class="form-field">
            <label for="login-email" class="form-label">
              E-Mail-Adresse<span class="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="login-email"
              v-model="email"
              type="email"
              class="form-input"
              :class="{ 'is-invalid': fieldError('email') }"
              autocomplete="email"
              @blur="touched.email = true"
            />
            <span v-if="fieldError('email')" class="form-error">{{ fieldError('email') }}</span>
          </div>

          <div class="form-field">
            <label for="login-password" class="form-label">
              Passwort<span class="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="login-password"
              v-model="password"
              type="password"
              class="form-input"
              :class="{ 'is-invalid': fieldError('password') }"
              autocomplete="current-password"
              @blur="touched.password = true"
            />
            <span v-if="fieldError('password')" class="form-error">{{ fieldError('password') }}</span>
          </div>

          <div v-if="loginError" class="alert alert-error auth-alert" role="alert">
            {{ loginError }}
          </div>

          <button type="submit" class="btn btn-primary btn-lg btn-block" :disabled="submitting">
            {{ submitting ? 'Anmeldung läuft …' : 'Anmelden' }}
          </button>
        </form>

        <div class="auth-footer">
          Noch kein Konto?
          <RouterLink :to="registerLink" class="auth-link">Registrieren</RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { login } from '../stores/auth';
import { isRequired, isValidEmail } from '../utils/validators';

const route = useRoute();
const router = useRouter();

const email = ref('');
const password = ref('');
const touched = reactive({ email: false, password: false });
const submittedAttempt = ref(false);
const submitting = ref(false);
const loginError = ref('');

const registerLink = computed(() =>
  route.query.redirect
    ? { name: 'register', query: { redirect: route.query.redirect } }
    : { name: 'register' }
);

const errors = computed(() => {
  const e = {};
  if (!isRequired(email.value)) {
    e.email = 'Bitte gib deine E-Mail-Adresse ein.';
  } else if (!isValidEmail(email.value)) {
    e.email = 'Bitte gib eine gültige E-Mail-Adresse ein.';
  }
  if (!isRequired(password.value)) {
    e.password = 'Bitte gib dein Passwort ein.';
  }
  return e;
});

function fieldError(name) {
  if (!submittedAttempt.value && !touched[name]) return '';
  return errors.value[name] || '';
}

async function handleSubmit() {
  submittedAttempt.value = true;
  loginError.value = '';
  if (Object.keys(errors.value).length > 0) return;

  submitting.value = true;
  try {
    const user = await login(email.value.trim(), password.value);
    if (user.role === 'admin' || user.role === 'main_admin') {
      await router.replace('/admin');
      return;
    }
    if (route.query.redirect === '/warenkorb') {
      await router.replace('/warenkorb');
      return;
    }
    await router.replace('/konto');
  } catch (err) {
    if (err.status === 401 || err.status === 400) {
      loginError.value = 'E-Mail-Adresse oder Passwort ist falsch.';
    } else {
      loginError.value = err.message || 'Anmeldung fehlgeschlagen. Bitte versuche es erneut.';
    }
  } finally {
    submitting.value = false;
  }
}
</script>

<style scoped>
.auth-container {
  max-width: 480px;
}

.auth-card {
  padding: 2rem;
}

.auth-title {
  margin: 0 0 0.4rem;
  font-size: 1.7rem;
}

.auth-subtitle {
  margin: 0 0 1.5rem;
  color: var(--ink-secondary);
  font-size: 0.95rem;
}

.auth-alert {
  margin-bottom: 1rem;
}

.auth-footer {
  margin-top: 1.4rem;
  padding-top: 1.15rem;
  border-top: 1px solid var(--border-light);
  text-align: center;
  font-size: 0.94rem;
  color: var(--ink-secondary);
}

.auth-link {
  color: var(--accent);
  font-weight: 600;
  margin-left: 0.25rem;
}

.auth-link:hover {
  text-decoration: underline;
}
</style>
