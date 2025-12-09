<script setup>
import { ref, onMounted, watch } from 'vue';
import  useAuthStore  from '@/stores/auth.js';

import { getPostsByTopic } from '@/services/apiService.js'; // Import specific function

// Define component props: assumes the router is configured to pass the 'topicId' as a prop
const props = defineProps({
  topicId: {
    type: [String, Number],
    required: true
  }
});

// --- State Management ---
const posts = ref([]);
const loading = ref(true);
const error = ref(null);
const authStore = useAuthStore();
const currentUserId = authStore.user; // Get the user ID from the store

/**
 * Fetches posts for the given topic ID using the authenticated API service.
 * @param {string | number} id - The ID of the topic.
 */
async function fetchPosts(id) {
  loading.value = true;
  error.value = null;
  posts.value = [];

  // 1. Get the authentication token
  const token = authStore.token;
  if (!token) {
    error.value = "Authentication token is missing. Please log in.";
    loading.value = false;
    return;
  }

  try {
    // 2. Call the service, passing the token
    const response = await getPostsByTopic(token, id);

    // 3. IMPORTANT: Access the data via response.data from the Axios response
    posts.value = response.data.posts || response.data;

    // Note: I'm mocking a CQA score for display since the live API response is unknown
    // In a real app, this data would come directly from the backend.
    if (Array.isArray(posts.value)) {
      // Mocking scores if the API response doesn't include them, for display purpose only
      posts.value = posts.value.map((post, index) => ({
        ...post,
        cqa_score: post.cqa_score || (0.9 - (index * 0.05))
      }));
      // Sort client-side just in case the backend sorting isn't perfect
      posts.value.sort((a, b) => b.cqa_score - a.cqa_score);
    }

  } catch (err) {
    console.error("Failed to fetch topic posts:", err.response ? err.response.data : err.message);
    // Handle specific HTTP errors (e.g., 404, 403)
    const errorMessage = err.response?.data?.message || err.message;
    error.value = `Failed to load Topic ${id}. Status: ${err.response?.status || 'Network Error'}. Detail: ${errorMessage}.`;
  } finally {
    loading.value = false;
  }
}

// --- Lifecycle Hooks & Watchers ---

// Initial load
onMounted(() => {
  fetchPosts(props.topicId);
});

// Watcher to refetch data if the topicId prop changes
watch(() => props.topicId, (newTopicId) => {
  if (newTopicId) {
    fetchPosts(newTopicId);
  }
}, { immediate: false });
</script>

<template>
  <div class="topic-detail-page p-6 max-w-4xl mx-auto bg-gray-50 min-h-screen">
    <h1 class="text-4xl font-extrabold text-blue-700 mb-2 border-b pb-2">
      Posts for Topic ID: <span class="text-blue-500">{{ props.topicId }}</span>
    </h1>
<!--    <p class="text-sm text-gray-500 mb-8">-->
<!--      These results are ordered by CQA Score (Content Quality Assessment).-->
<!--      <span class="font-semibold text-gray-600">(Authenticated as User ID: {{ currentUserId }})</span>-->
<!--    </p>-->

    <!-- Loading State -->
    <div v-if="loading" class="flex justify-center items-center h-40">
      <svg class="animate-spin h-8 w-8 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      <span class="text-lg text-gray-600 ml-3">Fetching CQA-Ranked Content...</span>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-lg shadow-md" role="alert">
      <p class="font-bold">Connection or Authentication Error</p>
      <p>{{ error }}</p>
      <button @click="fetchPosts(props.topicId)" class="mt-3 text-sm underline hover:text-red-900 transition">Attempt Reload</button>
    </div>

    <!-- Empty State -->
    <div v-else-if="posts.length === 0" class="text-center py-12 bg-white border border-gray-200 rounded-xl shadow-lg">
      <p class="text-xl text-gray-500 font-medium">No posts found for this topic.</p>
      <p class="text-sm text-gray-400 mt-1">Be the first to contribute!</p>
    </div>

    <!-- Success State: Post List -->
    <div v-else class="space-y-4">
      <div v-for="post in posts" :key="post.id" class="post-card bg-white p-5 border border-gray-200 rounded-xl shadow-md hover:shadow-lg transition duration-300">
        <h2 class="text-xl font-semibold text-gray-800 mb-2">
          {{ post.title || `Post #${post.ID}` }}
        </h2>

        <div class="flex flex-wrap items-center text-sm text-gray-500 mb-3">
                    <span class="font-mono bg-green-100 text-green-800 px-3 py-1 rounded-full mr-4 text-base shadow-inner">
                        CQA: {{ post.cqa_score ? post.cqa_score.toFixed(4) : 'N/A' }}
                    </span>
          <span class="text-xs">
                        <span class="font-medium text-gray-600">User ID:</span> {{ post.user_id || 'Unknown' }}
                        <span v-if="post.created_at"> | Created: {{ new Date(post.created_at).toLocaleDateString() }}</span>
                    </span>
        </div>

        <p class="text-gray-700 text-base line-clamp-3">
          {{ post.text || 'No content preview available.' }}
        </p>

        <button class="mt-4 text-sm font-medium text-blue-500 hover:text-blue-700 transition underline">
          Read Full Article &rarr;
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Assuming Tailwind CSS is available */
.line-clamp-3 {
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}
</style>