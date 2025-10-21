<template>
  <div>
    <div
      class="dropzone"
      :class="{ dragover }"
      @dragover.prevent="onDragOver"
      @dragleave.prevent="onDragLeave"
      @drop.prevent="onDrop"
      @click="onClick"
    >
      <p v-if="multiple">Drag & drop images here or click to select (multiple)</p>
      <p v-else>Drag & drop an image here or click to select</p>
      <input
        ref="fileInput"
        type="file"
        accept="image/*"
        :multiple="multiple"
        style="display: none"
        @change="onFileChange"
      />
    </div>
    <div class="preview-list" v-if="previews.length">
      <div v-for="(p, idx) in previews" :key="idx" class="preview-item">
        <img :src="p" alt="preview" />
        <button type="button" @click="removeAt(idx)">×</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onBeforeUnmount } from 'vue';

const props = withDefaults(defineProps<{ modelValue: File[]; multiple?: boolean }>(), {
  multiple: true
});

const emit = defineEmits<{ (e: 'update:modelValue', files: File[]): void }>();

const dragover = ref(false);
const fileInput = ref<HTMLInputElement | null>(null);
const previews = ref<string[]>([]);

watch(
  () => props.modelValue,
  (files) => {
    clearPreviews();
    for (const f of files || []) {
      const url = URL.createObjectURL(f);
      previews.value.push(url);
    }
  },
  { immediate: true }
);

function onDragOver() {
  dragover.value = true;
}

function onDragLeave() {
  dragover.value = false;
}

function onDrop(e: DragEvent) {
  dragover.value = false;
  const files = Array.from(e.dataTransfer?.files || []).filter((f) => f.type.startsWith('image/'));
  if (!files.length) return;
  const next = props.multiple ? [...(props.modelValue || []), ...files] : [files[0]];
  emit('update:modelValue', next);
}

function onClick() {
  fileInput.value?.click();
}

function onFileChange(e: Event) {
  const input = e.target as HTMLInputElement;
  const files = Array.from(input.files || []).filter((f) => f.type.startsWith('image/'));
  if (!files.length) return;
  const next = props.multiple ? [...(props.modelValue || []), ...files] : [files[0]];
  emit('update:modelValue', next);
  if (fileInput.value) fileInput.value.value = '';
}

function removeAt(idx: number) {
  const next = [...props.modelValue];
  next.splice(idx, 1);
  emit('update:modelValue', next);
}

function clearPreviews() {
  for (const url of previews.value) URL.revokeObjectURL(url);
  previews.value = [];
}

onBeforeUnmount(() => clearPreviews());
</script>
