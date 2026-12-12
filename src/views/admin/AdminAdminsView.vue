<template>
  <div class="admin-page">
    <div class="page-header admins-header">
      <div>
        <h1 class="page-title">Administratoren</h1>
        <p class="page-subtitle">
          Übersicht der Administratorkonten sowie Verwaltung deiner eigenen Kontodaten.
        </p>
      </div>

      <button
        v-if="isMainAdmin"
        type="button"
        class="btn btn-primary"
        @click="toggleCreateForm"
      >
        {{ showCreateForm ? 'Formular schließen' : 'Neuen Administrator anlegen' }}
      </button>
    </div>

    <!-- Neuen Administrator anlegen (nur main_admin — 14.12, 14.13) -->
    <div v-if="isMainAdmin && showCreateForm" class="card card-body create-admin-card">
      <h2 class="section-subtitle">Neuen Administrator anlegen</h2>
      <form novalidate @submit.prevent="handleCreateAdmin">
        <div class="form-grid">
          <div class="form-field">
            <label for="new-admin-firstName" class="form-label">
              Vorname<span class="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="new-admin-firstName"
              v-model="createForm.firstName"
              type="text"
              class="form-input"
              :class="{ 'is-invalid': createFieldError('firstName') }"
              @blur="createTouched.firstName = true"
            />
            <span v-if="createFieldError('firstName')" class="form-error">
              {{ createFieldError('firstName') }}
            </span>
          </div>

          <div class="form-field">
            <label for="new-admin-lastName" class="form-label">
              Nachname<span class="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="new-admin-lastName"
              v-model="createForm.lastName"
              type="text"
              class="form-input"
              :class="{ 'is-invalid': createFieldError('lastName') }"
              @blur="createTouched.lastName = true"
            />
            <span v-if="createFieldError('lastName')" class="form-error">
              {{ createFieldError('lastName') }}
            </span>
          </div>

          <div class="form-field">
            <label for="new-admin-email" class="form-label">
              E-Mail-Adresse<span class="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="new-admin-email"
              v-model="createForm.email"
              type="email"
              class="form-input"
              :class="{ 'is-invalid': createFieldError('email') }"
              @blur="createTouched.email = true"
            />
            <span v-if="createFieldError('email')" class="form-error">
              {{ createFieldError('email') }}
            </span>
          </div>

          <div class="form-field">
            <label for="new-admin-password" class="form-label">
              Passwort<span class="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              id="new-admin-password"
              v-model="createForm.password"
              type="password"
              class="form-input"
              :class="{ 'is-invalid': createFieldError('password') }"
              autocomplete="new-password"
              @blur="createTouched.password = true"
            />
            <span v-if="createFieldError('password')" class="form-error">
              {{ createFieldError('password') }}
            </span>
          </div>
        </div>

        <div v-if="createError" class="alert alert-error form-alert" role="alert">
          {{ createError }}
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary" :disabled="creating">
            {{ creating ? 'Wird angelegt …' : 'Administrator anlegen' }}
          </button>
          <button type="button" class="btn btn-secondary" @click="showCreateForm = false">
            Abbrechen
          </button>
        </div>
      </form>
    </div>

    <LoadingState v-if="loading" text="Administratoren werden geladen …" />

    <ErrorState
      v-else-if="loadError"
      :message="loadError"
      @retry="fetchAdmins"
    />

    <!-- Administratorenliste -->
    <div v-else class="admins-list">
      <article
        v-for="admin in orderedAdmins"
        :key="admin.id"
        class="card admin-item-card"
      >
        <div class="admin-item-row">
          <div class="admin-item-info">
            <div class="admin-name-line">
              <h2 class="admin-item-name">{{ admin.firstName }} {{ admin.lastName }}</h2>
              <span
                class="role-badge"
                :class="admin.role === 'main_admin' ? 'is-main' : 'is-admin'"
              >
                {{ getRoleLabel(admin.role) }}
              </span>
              <span v-if="isSelf(admin)" class="self-tag">Eigenes Konto</span>
            </div>
            <div class="admin-item-email">{{ admin.email }}</div>
          </div>

          <div class="admin-item-actions">
            <button
              v-if="canEditAdmin(admin)"
              type="button"
              class="btn btn-secondary btn-sm"
              @click="editingAdminId === admin.id ? cancelEditAdmin() : startEditAdmin(admin)"
            >
              {{ editingAdminId === admin.id ? 'Schließen' : 'Bearbeiten' }}
            </button>

            <button
              v-if="canDeleteAdmin(admin)"
              type="button"
              class="btn btn-danger-outline btn-sm"
              @click="adminToDelete = admin"
            >
              Löschen
            </button>
          </div>
        </div>

        <!-- Bearbeitungsformular (14.12) -->
        <form
          v-if="editingAdminId === admin.id"
          class="admin-edit-form"
          novalidate
          @submit.prevent="saveAdmin(admin)"
        >
          <div class="form-grid">
            <div class="form-field">
              <label :for="`edit-adm-fn-${admin.id}`" class="form-label">
                Vorname<span class="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                :id="`edit-adm-fn-${admin.id}`"
                v-model="editForm.firstName"
                type="text"
                class="form-input"
                :class="{ 'is-invalid': editFieldError('firstName') }"
                @blur="editTouched.firstName = true"
              />
              <span v-if="editFieldError('firstName')" class="form-error">
                {{ editFieldError('firstName') }}
              </span>
            </div>

            <div class="form-field">
              <label :for="`edit-adm-ln-${admin.id}`" class="form-label">
                Nachname<span class="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                :id="`edit-adm-ln-${admin.id}`"
                v-model="editForm.lastName"
                type="text"
                class="form-input"
                :class="{ 'is-invalid': editFieldError('lastName') }"
                @blur="editTouched.lastName = true"
              />
              <span v-if="editFieldError('lastName')" class="form-error">
                {{ editFieldError('lastName') }}
              </span>
            </div>

            <div class="form-field form-field-full">
              <label :for="`edit-adm-em-${admin.id}`" class="form-label">
                E-Mail-Adresse<span class="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                :id="`edit-adm-em-${admin.id}`"
                v-model="editForm.email"
                type="email"
                class="form-input"
                :class="{ 'is-invalid': editFieldError('email') }"
                @blur="editTouched.email = true"
              />
              <span v-if="editFieldError('email')" class="form-error">
                {{ editFieldError('email') }}
              </span>
            </div>
          </div>

          <div v-if="editError" class="alert alert-error form-alert" role="alert">
            {{ editError }}
          </div>

          <div class="form-actions">
            <button type="submit" class="btn btn-primary" :disabled="savingEdit">
              {{ savingEdit ? 'Wird gespeichert …' : 'Änderungen speichern' }}
            </button>
            <button
              type="button"
              class="btn btn-secondary"
              :disabled="savingEdit"
              @click="cancelEditAdmin"
            >
              Abbrechen
            </button>
          </div>
        </form>
      </article>
    </div>

    <!-- Eigenes Passwort ändern (14.12) -->
    <div class="card card-body own-password-card">
      <h2 class="section-subtitle">Eigenes Passwort ändern</h2>
      <form class="password-form" novalidate @submit.prevent="handlePasswordChange">
        <div class="form-field">
          <label for="adm-pw-current" class="form-label">
            Aktuelles Passwort<span class="required-mark" aria-hidden="true">*</span>
          </label>
          <input
            id="adm-pw-current"
            v-model="pwForm.currentPassword"
            type="password"
            class="form-input"
            :class="{ 'is-invalid': pwFieldError('currentPassword') }"
            autocomplete="current-password"
            @blur="pwTouched.currentPassword = true"
          />
          <span v-if="pwFieldError('currentPassword')" class="form-error">
            {{ pwFieldError('currentPassword') }}
          </span>
        </div>

        <div class="form-field">
          <label for="adm-pw-new" class="form-label">
            Neues Passwort<span class="required-mark" aria-hidden="true">*</span>
          </label>
          <input
            id="adm-pw-new"
            v-model="pwForm.newPassword"
            type="password"
            class="form-input"
            :class="{ 'is-invalid': pwFieldError('newPassword') }"
            autocomplete="new-password"
            @blur="pwTouched.newPassword = true"
          />
          <span v-if="pwFieldError('newPassword')" class="form-error">
            {{ pwFieldError('newPassword') }}
          </span>
        </div>

        <div class="form-field">
          <label for="adm-pw-confirm" class="form-label">
            Neues Passwort bestätigen<span class="required-mark" aria-hidden="true">*</span>
          </label>
          <input
            id="adm-pw-confirm"
            v-model="pwForm.confirmPassword"
            type="password"
            class="form-input"
            :class="{ 'is-invalid': pwFieldError('confirmPassword') }"
            autocomplete="new-password"
            @blur="pwTouched.confirmPassword = true"
          />
          <span v-if="pwFieldError('confirmPassword')" class="form-error">
            {{ pwFieldError('confirmPassword') }}
          </span>
        </div>

        <div v-if="pwError" class="alert alert-error form-alert" role="alert">
          {{ pwError }}
        </div>

        <button type="submit" class="btn btn-primary" :disabled="savingPassword">
          {{ savingPassword ? 'Wird gespeichert …' : 'Passwort speichern' }}
        </button>
      </form>
    </div>

    <ConfirmDialog
      :open="Boolean(adminToDelete)"
      title="Administrator löschen"
      :message="deleteDialogMessage"
      confirm-text="Administrator löschen"
      cancel-text="Abbrechen"
      :danger="true"
      :loading="deletingAdmin"
      @confirm="confirmDeleteAdmin"
      @cancel="adminToDelete = null"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { api } from '../../api/client';
import { authStore, isMainAdmin, refreshMe } from '../../stores/auth';
import { notify } from '../../stores/notifications';
import { isRequired, isValidEmail } from '../../utils/validators';
import { getRoleLabel } from '../../utils/labels';
import LoadingState from '../../components/LoadingState.vue';
import ErrorState from '../../components/ErrorState.vue';
import ConfirmDialog from '../../components/ConfirmDialog.vue';

const loading = ref(true);
const loadError = ref('');
const admins = ref([]);

const orderedAdmins = computed(() => {
  const main = admins.value.filter((a) => a.role === 'main_admin');
  const regular = admins.value.filter((a) => a.role !== 'main_admin');
  regular.sort((a, b) => {
    if (a.createdAt && b.createdAt) {
      return new Date(a.createdAt) - new Date(b.createdAt);
    }
    return 0;
  });
  return [...main, ...regular];
});

function isSelf(admin) {
  return Boolean(authStore.user && admin.id === authStore.user.id);
}

function canEditAdmin(admin) {
  if (isMainAdmin.value) return true;
  return isSelf(admin);
}

function canDeleteAdmin(admin) {
  return isMainAdmin.value && !isSelf(admin) && admin.role !== 'main_admin';
}

// Neuen Administrator anlegen
const showCreateForm = ref(false);
const creating = ref(false);
const createError = ref('');
const createSubmitted = ref(false);
const createTouched = reactive({
  firstName: false,
  lastName: false,
  email: false,
  password: false,
});
const createForm = reactive({
  firstName: '',
  lastName: '',
  email: '',
  password: '',
});

const createErrors = computed(() => {
  const e = {};
  if (!isRequired(createForm.firstName)) e.firstName = 'Bitte gib einen Vornamen ein.';
  if (!isRequired(createForm.lastName)) e.lastName = 'Bitte gib einen Nachnamen ein.';
  if (!isRequired(createForm.email)) {
    e.email = 'Bitte gib eine E-Mail-Adresse ein.';
  } else if (!isValidEmail(createForm.email)) {
    e.email = 'Bitte gib eine gültige E-Mail-Adresse ein.';
  }
  if (!isRequired(createForm.password)) e.password = 'Bitte gib ein Passwort ein.';
  return e;
});

function createFieldError(field) {
  if (!createSubmitted.value && !createTouched[field]) return '';
  return createErrors.value[field] || '';
}

function toggleCreateForm() {
  showCreateForm.value = !showCreateForm.value;
  createError.value = '';
  createSubmitted.value = false;
  Object.keys(createTouched).forEach((k) => {
    createTouched[k] = false;
  });
}

async function handleCreateAdmin() {
  createSubmitted.value = true;
  createError.value = '';
  if (Object.keys(createErrors.value).length > 0) return;

  creating.value = true;
  try {
    await api.createAdmin({
      firstName: createForm.firstName.trim(),
      lastName: createForm.lastName.trim(),
      email: createForm.email.trim(),
      password: createForm.password,
    });
    createForm.firstName = '';
    createForm.lastName = '';
    createForm.email = '';
    createForm.password = '';
    showCreateForm.value = false;
    await fetchAdmins();
    notify('Neuer Administrator wurde erfolgreich angelegt.', 'success');
  } catch (err) {
    createError.value = err.message || 'Administrator konnte nicht angelegt werden.';
  } finally {
    creating.value = false;
  }
}

// Administrator bearbeiten
const editingAdminId = ref('');
const savingEdit = ref(false);
const editError = ref('');
const editSubmitted = ref(false);
const editTouched = reactive({ firstName: false, lastName: false, email: false });
const editForm = reactive({ firstName: '', lastName: '', email: '' });

const editErrors = computed(() => {
  const e = {};
  if (!isRequired(editForm.firstName)) e.firstName = 'Bitte gib einen Vornamen ein.';
  if (!isRequired(editForm.lastName)) e.lastName = 'Bitte gib einen Nachnamen ein.';
  if (!isRequired(editForm.email)) {
    e.email = 'Bitte gib eine E-Mail-Adresse ein.';
  } else if (!isValidEmail(editForm.email)) {
    e.email = 'Bitte gib eine gültige E-Mail-Adresse ein.';
  }
  return e;
});

function editFieldError(field) {
  if (!editSubmitted.value && !editTouched[field]) return '';
  return editErrors.value[field] || '';
}

function startEditAdmin(admin) {
  editingAdminId.value = admin.id;
  editForm.firstName = admin.firstName || '';
  editForm.lastName = admin.lastName || '';
  editForm.email = admin.email || '';
  editError.value = '';
  editSubmitted.value = false;
  editTouched.firstName = false;
  editTouched.lastName = false;
  editTouched.email = false;
}

function cancelEditAdmin() {
  editingAdminId.value = '';
  editError.value = '';
}

async function saveAdmin(admin) {
  editSubmitted.value = true;
  editError.value = '';
  if (Object.keys(editErrors.value).length > 0) return;

  savingEdit.value = true;
  try {
    await api.updateAdmin(admin.id, {
      firstName: editForm.firstName.trim(),
      lastName: editForm.lastName.trim(),
      email: editForm.email.trim(),
    });
    editingAdminId.value = '';
    await fetchAdmins();
    if (isSelf(admin)) {
      await refreshMe().catch(() => {});
    }
    notify('Administratordaten wurden gespeichert.', 'success');
  } catch (err) {
    editError.value = err.message || 'Änderungen konnten nicht gespeichert werden.';
  } finally {
    savingEdit.value = false;
  }
}

// Administrator löschen
const adminToDelete = ref(null);
const deletingAdmin = ref(false);

const deleteDialogMessage = computed(() => {
  if (!adminToDelete.value) return '';
  return `Möchtest du das Administratorkonto von ${adminToDelete.value.firstName} ${adminToDelete.value.lastName} (${adminToDelete.value.email}) wirklich löschen?`;
});

async function confirmDeleteAdmin() {
  if (!adminToDelete.value) return;
  deletingAdmin.value = true;
  try {
    await api.deleteAdmin(adminToDelete.value.id);
    adminToDelete.value = null;
    await fetchAdmins();
    notify('Administrator wurde gelöscht.', 'info');
  } catch (err) {
    notify(err.message || 'Administrator konnte nicht gelöscht werden.', 'error');
  } finally {
    deletingAdmin.value = false;
  }
}

// Eigenes Passwort ändern
const pwForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
});
const pwTouched = reactive({
  currentPassword: false,
  newPassword: false,
  confirmPassword: false,
});
const pwSubmitted = ref(false);
const savingPassword = ref(false);
const pwError = ref('');

const pwErrors = computed(() => {
  const e = {};
  if (!isRequired(pwForm.currentPassword)) {
    e.currentPassword = 'Bitte gib dein aktuelles Passwort ein.';
  }
  if (!isRequired(pwForm.newPassword)) {
    e.newPassword = 'Bitte gib ein neues Passwort ein.';
  }
  if (!isRequired(pwForm.confirmPassword)) {
    e.confirmPassword = 'Bitte bestätige dein neues Passwort.';
  } else if (pwForm.newPassword !== pwForm.confirmPassword) {
    e.confirmPassword = 'Die neuen Passwörter stimmen nicht überein.';
  }
  return e;
});

function pwFieldError(field) {
  if (!pwSubmitted.value && !pwTouched[field]) return '';
  return pwErrors.value[field] || '';
}

async function handlePasswordChange() {
  pwSubmitted.value = true;
  pwError.value = '';
  if (Object.keys(pwErrors.value).length > 0) return;

  savingPassword.value = true;
  try {
    await api.updatePassword({
      currentPassword: pwForm.currentPassword,
      newPassword: pwForm.newPassword,
    });
    pwForm.currentPassword = '';
    pwForm.newPassword = '';
    pwForm.confirmPassword = '';
    pwSubmitted.value = false;
    pwTouched.currentPassword = false;
    pwTouched.newPassword = false;
    pwTouched.confirmPassword = false;
    notify('Dein Passwort wurde erfolgreich geändert.', 'success');
  } catch (err) {
    pwError.value = err.message || 'Passwort konnte nicht geändert werden.';
  } finally {
    savingPassword.value = false;
  }
}

async function fetchAdmins() {
  loading.value = true;
  loadError.value = '';
  try {
    const data = await api.getAdmins();
    admins.value = Array.isArray(data) ? data : [];
  } catch (err) {
    loadError.value = err.message || 'Administratoren konnten nicht geladen werden.';
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  fetchAdmins();
});
</script>

<style scoped>
.admins-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
}

.section-subtitle {
  margin: 0 0 1.15rem;
  font-size: 1.15rem;
}

.create-admin-card {
  margin-bottom: 1.5rem;
}

.admins-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1.75rem;
}

.admin-item-card {
  padding: 1.25rem 1.35rem;
}

.admin-item-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.admin-name-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.55rem;
}

.admin-item-name {
  margin: 0;
  font-size: 1.08rem;
}

.role-badge {
  padding: 0.2rem 0.65rem;
  border-radius: var(--radius-pill);
  font-size: 0.78rem;
  font-weight: 700;
}

.role-badge.is-main {
  background-color: var(--accent);
  color: #ffffff;
}

.role-badge.is-admin {
  background-color: var(--bg-subtle);
  color: var(--ink-primary);
  border: 1px solid var(--border-light);
}

.self-tag {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--success-ink);
  background-color: var(--success-bg);
  padding: 0.18rem 0.55rem;
  border-radius: var(--radius-pill);
}

.admin-item-email {
  margin-top: 0.25rem;
  font-size: 0.92rem;
  color: var(--ink-secondary);
}

.admin-item-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
}

.admin-edit-form {
  margin-top: 1.25rem;
  padding-top: 1.25rem;
  border-top: 1px solid var(--border-light);
}

.form-alert {
  margin-top: 1rem;
}

.form-actions {
  margin-top: 1.25rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.password-form {
  max-width: 460px;
}
</style>
