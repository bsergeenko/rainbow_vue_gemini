<template>
  <section class="page-section">
    <div class="container register-container">
      <div class="card card-body auth-card">
        <h1 class="auth-title">Registrieren</h1>
        <p class="auth-subtitle">
          Erstelle dein persönliches Konto bei Rainbow.design. Mit * gekennzeichnete Felder sind Pflichtfelder.
        </p>

        <form novalidate @submit.prevent="handleSubmit">
          <div class="form-grid">
            <div class="form-field">
              <label for="reg-firstName" class="form-label">
                Vorname<span class="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="reg-firstName"
                v-model="form.firstName"
                type="text"
                class="form-input"
                :class="{ 'is-invalid': fieldError('firstName') }"
                autocomplete="given-name"
                @blur="touch('firstName')"
              />
              <span v-if="fieldError('firstName')" class="form-error">{{ fieldError('firstName') }}</span>
            </div>

            <div class="form-field">
              <label for="reg-lastName" class="form-label">
                Nachname<span class="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="reg-lastName"
                v-model="form.lastName"
                type="text"
                class="form-input"
                :class="{ 'is-invalid': fieldError('lastName') }"
                autocomplete="family-name"
                @blur="touch('lastName')"
              />
              <span v-if="fieldError('lastName')" class="form-error">{{ fieldError('lastName') }}</span>
            </div>

            <div class="form-field form-field-full">
              <label for="reg-email" class="form-label">
                E-Mail-Adresse<span class="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="reg-email"
                v-model="form.email"
                type="email"
                class="form-input"
                :class="{ 'is-invalid': fieldError('email') }"
                autocomplete="email"
                @blur="touch('email')"
              />
              <span v-if="fieldError('email')" class="form-error">{{ fieldError('email') }}</span>
            </div>

            <div class="form-field">
              <label for="reg-password" class="form-label">
                Passwort<span class="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="reg-password"
                v-model="form.password"
                type="password"
                class="form-input"
                :class="{ 'is-invalid': fieldError('password') }"
                autocomplete="new-password"
                @blur="touch('password')"
              />
              <span v-if="fieldError('password')" class="form-error">{{ fieldError('password') }}</span>
            </div>

            <div class="form-field">
              <label for="reg-passwordConfirm" class="form-label">
                Passwortbestätigung<span class="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                id="reg-passwordConfirm"
                v-model="form.passwordConfirm"
                type="password"
                class="form-input"
                :class="{ 'is-invalid': fieldError('passwordConfirm') }"
                autocomplete="new-password"
                @blur="touch('passwordConfirm')"
              />
              <span v-if="fieldError('passwordConfirm')" class="form-error">{{ fieldError('passwordConfirm') }}</span>
            </div>
          </div>

          <h2 class="optional-heading">Adresse (optional)</h2>

          <div class="form-grid">
            <div class="form-field form-field-full">
              <label for="reg-street" class="form-label">Straße und Hausnummer</label>
              <input
                id="reg-street"
                v-model="form.street"
                type="text"
                class="form-input"
                autocomplete="street-address"
              />
            </div>

            <div class="form-field">
              <label for="reg-postalCode" class="form-label">Postleitzahl</label>
              <input
                id="reg-postalCode"
                v-model="form.postalCode"
                type="text"
                class="form-input"
                autocomplete="postal-code"
              />
            </div>

            <div class="form-field">
              <label for="reg-city" class="form-label">Ort</label>
              <input
                id="reg-city"
                v-model="form.city"
                type="text"
                class="form-input"
                autocomplete="address-level2"
              />
            </div>

            <div class="form-field form-field-full">
              <label for="reg-country" class="form-label">Land</label>
              <input
                id="reg-country"
                v-model="form.country"
                type="text"
                class="form-input"
                autocomplete="country-name"
              />
            </div>
          </div>

          <div v-if="submitError" class="alert alert-error auth-alert" role="alert">
            {{ submitError }}
          </div>

          <button type="submit" class="btn btn-primary btn-lg btn-block submit-btn" :disabled="submitting">
            {{ submitting ? 'Registrierung läuft …' : 'Registrieren' }}
          </button>
        </form>

        <div class="auth-footer">
          Du hast bereits ein Konto?
          <RouterLink :to="loginLink" class="auth-link">Anmelden</RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api } from '../api/client';
import { notify } from '../stores/notifications';
import { isRequired, isValidEmail } from '../utils/validators';

const route = useRoute();
const router = useRouter();

const form = reactive({
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  passwordConfirm: '',
  street: '',
  postalCode: '',
  city: '',
  country: '',
});

const touched = reactive({});
const submittedAttempt = ref(false);
const submitting = ref(false);
const submitError = ref('');

const loginLink = computed(() =>
  route.query.redirect
    ? { name: 'login', query: { redirect: route.query.redirect } }
    : { name: 'login' }
);

function touch(field) {
  touched[field] = true;
}

const errors = computed(() => {
  const e = {};
  if (!isRequired(form.firstName)) e.firstName = 'Bitte gib deinen Vornamen ein.';
  if (!isRequired(form.lastName)) e.lastName = 'Bitte gib deinen Nachnamen ein.';
  if (!isRequired(form.email)) {
    e.email = 'Bitte gib deine E-Mail-Adresse ein.';
  } else if (!isValidEmail(form.email)) {
    e.email = 'Bitte gib eine gültige E-Mail-Adresse ein.';
  }
  if (!isRequired(form.password)) {
    e.password = 'Bitte gib ein Passwort ein.';
  }
  if (!isRequired(form.passwordConfirm)) {
    e.passwordConfirm = 'Bitte bestätige dein Passwort.';
  } else if (form.password !== form.passwordConfirm) {
    e.passwordConfirm = 'Die beiden Passwörter stimmen nicht überein.';
  }
  return e;
});

function fieldError(field) {
  if (!submittedAttempt.value && !touched[field]) return '';
  return errors.value[field] || '';
}

async function handleSubmit() {
  submittedAttempt.value = true;
  submitError.value = '';
  if (Object.keys(errors.value).length > 0) return;

  submitting.value = true;
  try {
    await api.register({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      password: form.password,
      street: form.street.trim(),
      postalCode: form.postalCode.trim(),
      city: form.city.trim(),
      country: form.country.trim(),
    });

    await router.push(loginLink.value);
    notify(
      'Deine Registrierung war erfolgreich. Du kannst dich jetzt anmelden.',
      'success'
    );
  } catch (err) {
    submitError.value =
      err.message || 'Die Registrierung konnte nicht abgeschlossen werden.';
  } finally {
    submitting.value = false;
  }
}
</script>

<style scoped>
.register-container {
  max-width: 620px;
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

.optional-heading {
  margin: 1.6rem 0 0.9rem;
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--ink-primary);
}

.auth-alert {
  margin-top: 1.25rem;
}

.submit-btn {
  margin-top: 1.4rem;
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
