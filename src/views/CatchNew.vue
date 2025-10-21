<template>
  <div class="card">
    <h2 class="section-title">Log a Catch</h2>
    <form @submit.prevent="onSubmit" novalidate>
      <div class="grid cols-2">
        <div class="field">
          <label class="label" for="species">Species</label>
          <input id="species" v-model="species" class="input" placeholder="e.g., Trout" />
          <div class="error" v-if="errors.species">{{ errors.species }}</div>
        </div>
        <div class="field">
          <label class="label" for="time">Time</label>
          <input id="time" v-model="time" type="datetime-local" class="input" />
          <div class="error" v-if="errors.time">{{ errors.time }}</div>
        </div>
      </div>

      <div class="grid cols-2">
        <div class="field">
          <label class="label" for="weight">Weight (kg)</label>
          <input id="weight" v-model="weight" type="number" step="0.01" class="input" />
          <div class="error" v-if="errors.weight">{{ errors.weight }}</div>
        </div>
        <div class="field">
          <label class="label" for="length">Length (cm)</label>
          <input id="length" v-model="length" type="number" step="0.1" class="input" />
          <div class="error" v-if="errors.length">{{ errors.length }}</div>
        </div>
      </div>

      <div class="field">
        <label class="label" for="location">Location</label>
        <input id="location" v-model="location" class="input" placeholder="Lake, River, GPS..." />
        <div class="error" v-if="errors.location">{{ errors.location }}</div>
      </div>

      <div class="field">
        <label class="label">Photos</label>
        <ImageUploader v-model="photos" />
        <small>Photos are kept locally and not uploaded.</small>
        <div class="error" v-if="errors.photos">{{ errors.photos }}</div>
      </div>

      <div class="field">
        <label class="label" for="notes">Notes</label>
        <textarea id="notes" v-model="notes" class="textarea" rows="3" placeholder="Optional notes" />
      </div>

      <div style="display:flex; gap:8px; align-items:center;">
        <button class="button" type="submit">Submit</button>
        <span v-if="submitted" style="color:#16a34a;">Success! Catch recorded (mock)</span>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import ImageUploader from '../components/ImageUploader.vue';
import { validateCatchForm } from '../validation/catch';
import { showToast } from '../utils/toast';

const species = ref('');
const weight = ref('');
const length = ref('');
const time = ref('');
const location = ref('');
const notes = ref('');
const photos = ref<File[]>([]);

const errors = ref<Record<string, string | undefined>>({});
const submitted = ref(false);

function onSubmit() {
  submitted.value = false;
  errors.value = {};
  const res = validateCatchForm({
    species: species.value,
    weight: weight.value,
    length: length.value,
    time: time.value,
    location: location.value,
    notes: notes.value,
    photos: photos.value
  });

  if (!res.success) {
    const flat = res.error.flatten();
    errors.value = {
      species: flat.fieldErrors.species?.[0],
      weight: flat.fieldErrors.weight?.[0],
      length: flat.fieldErrors.length?.[0],
      time: flat.fieldErrors.time?.[0],
      location: flat.fieldErrors.location?.[0],
      photos: flat.fieldErrors.photos?.[0]
    };
    return;
  }

  setTimeout(() => {
    submitted.value = true;
    showToast('Catch saved successfully', 'success');
    // reset form after a moment
    species.value = '';
    weight.value = '';
    length.value = '';
    time.value = '';
    location.value = '';
    notes.value = '';
    photos.value = [];
  }, 300);
}
</script>
