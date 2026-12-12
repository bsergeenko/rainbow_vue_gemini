<template>
  <section class="page-section">
    <div class="container contact-container">
      <div class="page-header">
        <h1 class="page-title">Kontakt</h1>
        <p class="page-subtitle">
          Du hast Fragen zu unseren Regenmänteln oder zu deinem individuellen Design? Schreib uns gerne eine Nachricht.
        </p>
      </div>

      <div class="contact-layout">
        <form class="card card-body contact-form" novalidate @submit.prevent="handleSubmit">
          <div class="form-field">
            <label for="contact-name" class="form-label">
              Name<span class="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="contact-name"
              v-model="form.name"
              type="text"
              class="form-input"
              :class="{ 'is-invalid': fieldError('name') }"
              autocomplete="name"
              @blur="touch('name')"
            />
            <span v-if="fieldError('name')" class="form-error">{{ fieldError('name') }}</span>
          </div>

          <div class="form-field">
            <label for="contact-email" class="form-label">
              E-Mail-Adresse<span class="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="contact-email"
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
            <label for="contact-subject" class="form-label">
              Betreff<span class="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="contact-subject"
              v-model="form.subject"
              type="text"
              class="form-input"
              :class="{ 'is-invalid': fieldError('subject') }"
              @blur="touch('subject')"
            />
            <span v-if="fieldError('subject')" class="form-error">{{ fieldError('subject') }}</span>
          </div>

          <div class="form-field">
            <label for="contact-message" class="form-label">
              Nachricht<span class="required-mark" aria-hidden="true">*</span>
            </label>
            <textarea
              id="contact-message"
              v-model="form.message"
              class="form-textarea"
              :class="{ 'is-invalid': fieldError('message') }"
              rows="5"
              @blur="touch('message')"
            ></textarea>
            <span v-if="fieldError('message')" class="form-error">{{ fieldError('message') }}</span>
          </div>

          <div v-if="submitError" class="alert alert-error contact-alert" role="alert">
            {{ submitError }}
          </div>

          <button type="submit" class="btn btn-primary btn-lg" :disabled="submitting">
            {{ submitting ? 'Wird gesendet …' : 'Nachricht senden' }}
          </button>
        </form>

        <aside class="card card-body contact-social-card">
          <h2 class="social-heading">Folge uns</h2>
          <p class="social-text">
            Entdecke neue Regenmäntel, Farben und handgefertigte Rückenmotive auch auf unseren Social-Media-Kanälen.
          </p>
          <div class="social-links-stack">
            <a
              :href="SOCIAL_LINKS.instagram"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-secondary btn-block"
            >
              Instagram
            </a>
            <a
              :href="SOCIAL_LINKS.facebook"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-secondary btn-block"
            >
              Facebook
            </a>
          </div>
        </aside>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { api } from '../api/client';
import { authStore, isLoggedIn, refreshMe } from '../stores/auth';
import { notify } from '../stores/notifications';
import { SOCIAL_LINKS } from '../utils/labels';
import { isRequired, isValidEmail } from '../utils/validators';

const form = reactive({
  name: '',
  email: '',
  subject: '',
  message: '',
});

const touched = reactive({});
const submittedAttempt = ref(false);
const submitting = ref(false);
const submitError = ref('');

function touch(field) {
  touched[field] = true;
}

const errors = computed(() => {
  const e = {};
  if (!isRequired(form.name)) e.name = 'Bitte gib deinen Namen ein.';
  if (!isRequired(form.email)) {
    e.email = 'Bitte gib deine E-Mail-Adresse ein.';
  } else if (!isValidEmail(form.email)) {
    e.email = 'Bitte gib eine gültige E-Mail-Adresse ein.';
  }
  if (!isRequired(form.subject)) e.subject = 'Bitte gib einen Betreff ein.';
  if (!isRequired(form.message)) e.message = 'Bitte gib eine Nachricht ein.';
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
    await api.sendContact({
      name: form.name.trim(),
      email: form.email.trim(),
      subject: form.subject.trim(),
      message: form.message.trim(),
    });
    notify('Vielen Dank für deine Nachricht.', 'success');
    form.name = '';
    form.email = '';
    form.subject = '';
    form.message = '';
    submittedAttempt.value = false;
    Object.keys(touched).forEach((k) => delete touched[k]);
  } catch (err) {
    submitError.value = err.message || 'Nachricht konnte nicht gesendet werden.';
  } finally {
    submitting.value = false;
  }
}

onMounted(async () => {
  if (isLoggedIn.value) {
    try {
      await refreshMe();
    } catch {
      // ignore
    }
    const u = authStore.user;
    if (u) {
      form.name = [u.firstName, u.lastName].filter(Boolean).join(' ');
      form.email = u.email || '';
    }
  }
});
</script>

<style scoped>
.contact-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 0.8fr);
  gap: 2rem;
  align-items: start;
}

.contact-alert {
  margin-bottom: 1rem;
}

.social-heading {
  margin: 0 0 0.6rem;
  font-size: 1.15rem;
}

.social-text {
  margin: 0 0 1.25rem;
  color: var(--ink-secondary);
  font-size: 0.94rem;
}

.social-links-stack {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

@media (max-width: 820px) {
  .contact-layout {
    grid-template-columns: 1fr;
  }
}
</style>
