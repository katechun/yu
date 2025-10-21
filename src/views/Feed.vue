<template>
  <div>
    <h2 class="section-title">Community Feed</h2>
    <EmptyState v-if="!posts.length">Nothing here yet. Be the first to post a catch!</EmptyState>
    <div v-else class="grid" style="gap:16px;">
      <div v-for="post in posts" :key="post.id" class="card">
        <div style="display:flex; align-items:center; gap:8px; margin-bottom:8px;">
          <div style="width:32px; height:32px; border-radius:50%; background:#e5e7eb;"></div>
          <div style="font-weight:600;">{{ post.author }}</div>
          <div style="color:#6b7280; font-size:12px;">{{ formatDate(post.createdAt) }}</div>
        </div>
        <div v-if="post.images.length" class="img-grid" :style="gridStyle(post.images.length)">
          <img v-for="(img, idx) in post.images" :key="idx" :src="img" alt="post image" style="width:100%; height:180px; object-fit:cover; border-radius:8px;" />
        </div>
        <div v-else class="empty">No images</div>
        <div style="display:flex; align-items:center; justify-content:space-between; margin-top:8px;">
          <div style="color:#6b7280; font-size:14px;">❤️ {{ post.likeCount }}</div>
          <div style="color:#374151;">{{ post.caption }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { mockPosts } from '../data/mockPosts';
import EmptyState from '../components/EmptyState.vue';

const posts = mockPosts;

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString();
}

function gridStyle(count: number) {
  const cols = count >= 3 ? 3 : count;
  return { display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: '6px' } as const;
}
</script>
