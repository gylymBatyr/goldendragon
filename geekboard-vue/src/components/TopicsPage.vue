<template>
  <div class="max-w-4xl mx-auto p-6 md:p-10 bg-white shadow-lg rounded-xl my-8">
    <h1 class="text-3xl md:text-4xl font-extrabold text-gray-900 mb-6 border-b-2 border-indigo-500 pb-2">
      🔍 Обзор Всех Тем (Topics)
    </h1>

    <div class="mb-8">
      <input
          type="text"
          v-model="searchTerm"
          @input="handleSearch"
          placeholder="Искать темы..."
          class="w-full p-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-indigo-500 transition duration-150"
      />
    </div>

    <div v-if="loading" class="text-center p-10 text-indigo-600">
      <div class="animate-spin mx-auto w-8 h-8 border-4 border-current border-t-transparent rounded-full"></div>
      <p class="mt-4">Загрузка списка тем...</p>
    </div>

    <div v-else-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">
      <p class="font-bold">Ошибка:</p>
      <p>{{ error }}</p>
      <button @click="fetchTopics" class="mt-2 text-sm font-semibold underline">Повторить попытку</button>
    </div>

    <div v-else-if="topics.length > 0" class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <router-link
          v-for="topic in topics"
          :key="topic.ID"
          :to="{ name: 'TopicDetail', params: { topicId: topic.ID } }"
          class="block p-5 bg-indigo-50 hover:bg-indigo-100 rounded-lg shadow-md transition duration-300 ease-in-out transform hover:scale-[1.02] border-l-4 border-indigo-600 cursor-pointer"
      >
        <h2 class="text-xl font-semibold text-gray-800">{{ topic.name }}</h2>
        <p class="mt-1 text-sm text-gray-600">Перейти к материалам по этой теме</p>
      </router-link>
    </div>

    <div v-else class="text-center p-10 bg-gray-50 rounded-lg">
      <p class="text-gray-500 italic">{{ searchTerm ? 'По вашему запросу ничего не найдено.' : 'Темы пока не созданы.' }}</p>
    </div>
  </div>
</template>


// TopicsPage.vue

<script setup>
import { ref, onMounted } from 'vue';
import useAuthStore  from '@/stores/auth';
import {getTopics, getUserByToken, searchTopics} from "@/services/apiService.js"; // Assuming Pinia store import

// --- STORE ACCESS ---
const authStore = useAuthStore();
const token = authStore.token; // Access token directly from store state


// --- STATE ---
const topics = ref([]);
const loading = ref(true);
const error = ref(null);
const searchTerm = ref(''); // State for the search bar input
let searchTimeout = null; // Used for debouncing

const fetchTopics = async (query = '') => {
  loading.value = true;
  error.value = null;

  try {
    let response;

    if (query.trim()) {
      // 💡 If there's a search term, call the search API
      // const userData = (await getTopics()).data;
      response = await searchTopics(query.trim());
    } else {
      // 💡 If no search term, fetch the full list (using the original fetchTopics, assuming it's available and doesn't require a token for public list)
      // NOTE: You might need to pass the token if the original fetchTopics requires it, based on your apiService setup.
      response = await getTopics(); // Assuming you rename the imported fetchTopics to avoid recursion
    }

    // Axios response data is usually in .data
    console.log(response)
    topics.value = response.data || [];

  } catch (err) {
    console.error('Failed to fetch topics:', err);
    error.value = err.response?.data?.message || err.message || 'Не удалось загрузить темы.';
    topics.value = []; // Clear list on error
  } finally {
    loading.value = false;
  }
};

// --- SEARCH HANDLER ---
const handleSearch = () => {
  // Clear the previous timeout to "debounce" the input
  clearTimeout(searchTimeout);

  searchTimeout = setTimeout(() => {
    // Only trigger the fetch if the search term is at least 2 characters long
    // or if it's empty (to reload the full list).
    if (searchTerm.value.trim().length >= 2 || searchTerm.value.trim().length === 0) {
      fetchTopics(searchTerm.value);
    }
  }, 300); // Wait 300ms after the user stops typing
};

// --- LIFECYCLE HOOKS ---
onMounted(() => {
  fetchTopics();
});
</script>

<style scoped>
/* Scoped styles */
</style>