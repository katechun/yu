<template>
  <div class="grid cols-2">
    <div class="card">
      <h2 class="section-title">Profile</h2>
      <form @submit.prevent="onSubmit" novalidate>
        <div class="field">
          <label class="label" for="nickname">Nickname</label>
          <input id="nickname" v-model="nickname" class="input" />
          <div class="error" v-if="errors.nickname">{{ errors.nickname }}</div>
        </div>
        <div class="field">
          <label class="label">Avatar</label>
          <div style="display: flex; align-items: center; gap: 12px;">
            <img v-if="avatarUrl" :src="avatarUrl" alt="avatar" class="avatar" />
            <ImageUploader :multiple="false" v-model="avatarFiles" />
          </div>
          <small>Upload placeholder only; image is stored locally.</small>
        </div>
        <button class="button" type="submit">Save</button>
      </form>
    </div>
    <div class="card">
      <h2 class="section-title">Stats</h2>
      <div class="grid">
        <div>
          <div class="label">Trips</div>
          <div style="font-size: 28px; font-weight: 700;">{{ state.trips }}</div>
        </div>
        <div>
          <div class="label">Points</div>
          <div style="font-size: 28px; font-weight: 700;">{{ state.points }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useAuth } from '../store/auth';
import { validateProfileForm } from '../validation/profile';
import { showToast } from '../utils/toast';
import ImageUploader from '../components/ImageUploader.vue';

const { state, setNickname, setAvatarUrl } = useAuth();

const nickname = ref(state.nickname);
const avatarFiles = ref<File[]>([]);
const avatarUrl = ref(state.avatarUrl);

const errors = ref<{ nickname?: string }>({});

watch(avatarFiles, async (files) => {
  if (!files.length) return;
  const file = files[0];
  const dataUrl = await toDataUrl(file);
  avatarUrl.value = dataUrl;
});

function toDataUrl(file: File) {
  return new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

function onSubmit() {
  errors.value = {};
  const res = validateProfileForm({ nickname: nickname.value });
  if (!res.success) {
    const issues = res.error.flatten().fieldErrors;
    errors.value.nickname = issues.nickname?.[0];
    return;
  }
  setNickname(nickname.value.trim());
  if (avatarUrl.value) setAvatarUrl(avatarUrl.value);
  showToast('Profile updated', 'success');
}
</script>
