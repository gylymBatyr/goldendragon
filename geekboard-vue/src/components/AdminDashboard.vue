<template>
  <div class="min-h-screen p-4 md:p-8 bg-gray-50">
    <div v-if="loading" class="text-center p-20">
      <div class="animate-spin mx-auto w-10 h-10 text-red-600 border-4 border-current border-t-transparent rounded-full"></div>
      <p class="mt-4 text-gray-600">Загрузка административных данных...</p>
    </div>

    <div v-else-if="!isAdmin" class="max-w-2xl mx-auto my-16 p-8 bg-red-100 rounded-xl shadow-xl text-center">
      <svg class="w-12 h-12 text-red-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"></path></svg>
      <h2 class="text-2xl font-bold text-red-800">Доступ запрещен</h2>
      <p class="text-red-700 mt-2">У вас нет прав администратора для просмотра этой страницы.</p>
    </div>

    <div v-else class="max-w-6xl mx-auto">
      <h1 class="text-4xl font-extrabold text-gray-900 mb-8 border-b-4 border-red-600 pb-2">
        Панель Администратора
      </h1>
      <p class="text-gray-600 mb-6">Управление основными ресурсами: темы (Topics) и типы постов (Post Types).</p>

      <div v-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-6" role="alert">
        Ошибка загрузки данных: {{ error }}
        <button @click="fetchData" class="ml-3 font-semibold underline">Повторить</button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-8">

        <div class="bg-white p-6 rounded-xl shadow-lg border-t-4 border-blue-600">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-2xl font-bold text-gray-800">Темы ({{ topics.length }})</h2>
            <button class="flex items-center space-x-2 text-white bg-blue-600 hover:bg-blue-700 py-2 px-4 rounded-lg font-semibold transition duration-200"
                    @click="handleEditTopic(null)">
              <span class="text-lg">+</span>
              <span>Добавить</span>
            </button>
          </div>
          <ul class="space-y-3 mt-4">
            <li v-for="topic in topics" :key="topic.ID" class="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-200">
              <span class="font-medium text-gray-700">{{ topic.name }}</span>
              <div class="flex space-x-2">
                <button title="Редактировать" class="text-blue-500 hover:text-blue-700 p-1 rounded-full hover:bg-blue-100 transition"
                        @click="handleEditTopic(topic)">
                  &#9998;
                </button>
                <button title="Удалить" class="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-100 transition"
                        @click="deleteTopicHandler(topic.ID, topic.name)">
                  &#128465;
                </button>
              </div>
            </li>
            <li v-if="topics.length === 0 && !loading" class="text-gray-500 italic p-3">Темы не найдены.</li>
          </ul>
        </div>

        <div class="bg-white p-6 rounded-xl shadow-lg border-t-4 border-green-600">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-2xl font-bold text-gray-800">Типы Постов ({{ postTypes.length }})</h2>
            <button class="flex items-center space-x-2 text-white bg-green-600 hover:bg-green-700 py-2 px-4 rounded-lg font-semibold transition duration-200"
                    @click="handleEditPostType(null)">
              <span class="text-lg">+</span>
              <span>Добавить</span>
            </button>
          </div>
          <ul class="space-y-3 mt-4">
            <li v-for="typeItem in postTypes" :key="typeItem.ID" class="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-200">
              <span class="font-medium text-gray-700">{{ typeItem.name }}</span>
              <div class="flex space-x-2">
                <button title="Редактировать" class="text-blue-500 hover:text-blue-700 p-1 rounded-full hover:bg-blue-100 transition"
                        @click="handleEditPostType(typeItem)">
                  &#9998;
                </button>
                <button title="Удалить" class="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-100 transition"
                        @click="deletePostTypeHandler(typeItem.ID, typeItem.name)">
                  &#128465;
                </button>
              </div>
            </li>
            <li v-if="postTypes.length === 0 && !loading" class="text-gray-500 italic p-3">Типы постов не найдены.</li>
          </ul>
        </div>
      </div>
    </div>
  </div>

  <div v-if="isModalOpen" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
    <div class="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
      <h3 class="text-xl font-bold mb-4">{{ isEditing ? 'Редактировать' : 'Создать' }} {{ modalType === 'topic' ? 'Тему' : 'Тип Поста' }}</h3>
      <input
          v-model="modalName"
          type="text"
          class="w-full p-2 border border-gray-300 rounded-md mb-4"
          placeholder="Введите название"
      />
      <div class="flex justify-end space-x-3">
        <button @click="isModalOpen = false; error = null;" class="py-2 px-4 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400">Отмена</button>
        <button
            @click="saveItem"
            class="py-2 px-4 bg-red-600 text-white rounded-lg hover:bg-red-700"
            :disabled="!modalName || !modalName.trim()"
        >
          Сохранить
        </button>
<!--        <button @click="saveItem" class="py-2 px-4 bg-red-600 text-white rounded-lg hover:bg-red-700" :disabled="!modalName.trim()">Сохранить</button>-->
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import useAuthStore  from '@/stores/auth';
import {
  createPostType,
  createTopic,
  deletePostType,
  deleteTopic,
  getPostTypes,
  getTopics,
  updatePostType,
  updateTopic
} from "@/services/apiService.js"; // Import Pinia Store

// --- STORE ACCESS ---
const authStore = useAuthStore();
const currentUser = computed(() => authStore.user);
const token = computed(() => authStore.token);

// --- CONFIGURATION ---
const API_BASE_URL = 'http://localhost:8080';

// Simple utility for authenticated API calls
const apiCall = async (endpoint, method = 'GET', body = null) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token.value) {
    headers['Authorization'] = `Bearer ${token.value}`;
  }

  const config = {
    method,
    headers,
    body: body ? JSON.stringify(body) : null,
  };


  const response = await fetch(url, config);
  // const response = await fetch(url, config);

  // const data = await response.json();

  // 💡 NEW LOGIC: Check for 204 No Content
  if (response.status === 204) {
    return null; // Successfully deleted, but no content to parse. Return null.
  }

  try {
    const data = await response.json();

    if (!response.ok) {
      const errorMsg = data.error || data.message || `HTTP Error ${response.status}`;
      throw { status: response.status, message: errorMsg };
    }

    return data;

  } catch (e) {
    // Catch JSON parsing errors if a body was expected but wasn't valid JSON
    throw { status: response.status, message: 'Invalid JSON response from server.' };
  }
};

// --- STATE ---
const topics = ref([]);
const postTypes = ref([]);
const loading = ref(true);
const error = ref(null);

// Modal State
const isModalOpen = ref(false);
const isEditing = ref(false);
const modalType = ref(''); // 'topic' or 'postType'
const currentItemID = ref(null); // ID of the item being edited
const modalName = ref(''); // Name of the item being edited/created

// --- COMPUTED ---
const isAdmin = computed(() => {
  return currentUser.value && currentUser.value.role === 'admin';
});

// --- CORE DATA FETCHING ---
const fetchData = async () => {
  if (!isAdmin.value) {
    loading.value = false;
    return;
  }

  loading.value = true;
  error.value = null;

  try {
    // const topicsData = await apiCall('/topics');
    const topicsData = (await getTopics()).data;
    topics.value = topicsData || [];

    const postTypesData = (await getPostTypes()).data;
    postTypes.value = postTypesData || [];

  } catch (err) {
    console.error('Failed to fetch administrative data:', err);
    error.value = err.message || 'Не удалось загрузить административные данные.';
  } finally {
    loading.value = false;
  }
};

// --- CRUD HANDLERS (TOPICS) ---
const handleEditTopic = (topic) => {
  error.value = null;
  modalType.value = 'topic';
  if (topic) {
    isEditing.value = true;
    currentItemID.value = topic.ID;
    modalName.value = topic.Name;
  } else {
    isEditing.value = false;
    currentItemID.value = null;
    modalName.value = '';
  }
  isModalOpen.value = true;
};

const deleteTopicHandler = async (id, name) => {
  if (!confirm(`Вы уверены, что хотите удалить тему "${name}"?`)) {
    return;
  }
  error.value = null;
  try {
    await deleteTopic(token.value, id)
    await fetchData(); // Re-fetch the list
  } catch (err) {
    console.error('Failed to delete topic:', err);
    error.value = `Не удалось удалить тему: ${err.message}`;
  }
};

// --- CRUD HANDLERS (POST TYPES) ---
const handleEditPostType = (typeItem) => {
  error.value = null;
  modalType.value = 'postType';
  if (typeItem) {
    isEditing.value = true;
    currentItemID.value = typeItem.ID;
    modalName.value = typeItem.Name;
  } else {
    isEditing.value = false;
    currentItemID.value = null;
    modalName.value = '';
  }
  isModalOpen.value = true;
};

const deletePostTypeHandler = async (id, name) => {
  if (!confirm(`Вы уверены, что хотите удалить тип поста "${name}"?`)) {
    return;
  }
  error.value = null;
  try {
    await deletePostType(token.value, id)
    await fetchData(); // Re-fetch the list
  } catch (err) {
    console.error('Failed to delete post type:', err);
    error.value = `Не удалось удалить тип поста: ${err.message}`;
  }
};

// --- UNIVERSAL SAVE LOGIC ---
const saveItem = async () => {
  if (!modalName.value.trim()) return;

  const itemData = { Name: modalName.value };
  let endpoint = '';
  let method = '';

  // Determine endpoint and method based on type and editing status
  if (modalType.value === 'topic') {
    endpoint = '/admin/topics';
    if (isEditing.value) {
      await updateTopic(token.value, currentItemID.value,itemData)
    } else {
      await createTopic(token.value, itemData)
    }
  } else if (modalType.value === 'postType') {
    endpoint = '/admin/post-types';
    if (isEditing.value) {
      await updatePostType(token.value, currentItemID.value,itemData)
    } else {
      await createPostType(token.value, itemData)
    }
  }



  error.value = null;
  try {
    // await apiCall(endpoint, method, itemData);
    isModalOpen.value = false;
    await fetchData(); // Refresh data after successful save
  } catch (err) {
    console.error('Save failed:', err);
    error.value = `Не удалось сохранить элемент: ${err.message}`;
  }
};


// --- LIFECYCLE HOOKS ---
onMounted(() => {
  // Check token to ensure we don't try to fetch data if the user is not authenticated
  if (token.value) {
    fetchData();
  } else {
    // User might be logged out or the token check is pending
    loading.value = false;
  }
});

// Watch for changes in the current user to trigger data fetch (if user logs in later)
// Although the recommended approach is using a router guard, this is a component-level fallback.
// watch(currentUser, (newUser) => {
//     if (newUser && !loading.value) {
//         fetchData();
//     }
// });

</script>

<style scoped>
/* No specific styles needed for Tailwind, but you can add custom ones here if required */
</style>