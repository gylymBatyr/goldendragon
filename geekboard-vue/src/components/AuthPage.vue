<template>
  <div class="auth-container">
    <h2>{{ isLogin ? 'Login' : 'Register' }}</h2>

    <form @submit.prevent="handleSubmit">

      <div class="form-group" v-if="!isLogin">
        <label for="name">Name:</label>
        <input type="text" id="name" v-model="name" required />
      </div>

      <div class="form-group">
        <label for="email">Email:</label>
        <input type="email" id="email" v-model="email" required />
      </div>

      <div class="form-group">
        <label for="password">Password:</label>
        <input type="password" id="password" v-model="password" required />
      </div>

      <div class="form-group" v-if="!isLogin">
        <label for="confirmPassword">Confirm Password:</label>
        <input type="password" id="confirmPassword" v-model="confirmPassword" required />
      </div>

      <button type="submit" :disabled="isLoading">
        <span v-if="isLoading">Processing...</span>
        <span v-else>{{ isLogin ? 'Login' : 'Register' }}</span>
      </button>
    </form>

    <p class="toggle-mode">
      {{ isLogin ? "Don't have an account?" : "Already have an account?" }}
      <a href="#" @click.prevent="isLogin = !isLogin; resetForm()">
        {{ isLogin ? 'Register' : 'Login' }}
      </a>
    </p>

    <p v-if="errorMessage" class="error-message">⚠️ {{ errorMessage }}</p>

  </div>
</template>

<script setup>
// Import your service functions
import { registerUser, loginUser } from '@/services/apiService';
import { ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
// 💡 1. Import your Pinia Auth Store
import useAuthStore from '@/stores/auth';

const route = useRoute();
const router = useRouter();

// 💡 2. Initialize the store instance
const authStore = useAuthStore();

// Initialize isLogin based on the URL path
const isLogin = ref(route.path === '/login');

// State for form inputs and UI
const name = ref('');
const email = ref('');
const password = ref('');
const confirmPassword = ref('');
const errorMessage = ref('');
const isLoading = ref(false);

watch(() => route.path, (newPath) => {
  isLogin.value = newPath === '/login';
  resetForm(); // Reset when switching paths
});

// Function to reset form fields and errors when switching modes
const resetForm = () => {
  name.value = '';
  email.value = '';
  password.value = '';
  confirmPassword.value = '';
  errorMessage.value = '';
};

const handleSubmit = async () => {
  errorMessage.value = '';

  // 1. Client-side Validation (Registration)
  if (!isLogin.value) {
    if (password.value !== confirmPassword.value) {
      errorMessage.value = 'Passwords do not match.';
      return;
    }
    if (!name.value) {
      errorMessage.value = 'Name is required for registration.';
      return;
    }
  }

  isLoading.value = true;

  try {
    if (isLogin.value) {
      // **Login API Request**
      const credentials = {
        email: email.value,
        password: password.value,
      };

      const response = await loginUser(credentials);

      // Assume the API returns: { token: '...', user: { ... } }
      const { token, user } = response.data;

      // ----------------------------------------------------
      // 💡 3. Call the Pinia action to store token and user
      // ----------------------------------------------------
      await authStore.login(token, user);

      console.log('Login successful! Token stored in Pinia.');

      // 💡 4. Redirect the user to the dashboard
      router.push('/dashboard');

    } else {
      // **Registration API Request**
      const userData = {
        mail: email.value,
        password: password.value,
        name: name.value,
        role: "user"
      };

      const response = await registerUser(userData);

      console.log('Registration successful! Response:', response.data.message);

      // On successful registration, switch to login mode and pre-fill email
      isLogin.value = true;
      resetForm();
      email.value = userData.mail;
      errorMessage.value = 'Registration successful! Please log in.';
    }

  } catch (error) {
    // 2. Handle API Errors (e.g., 401 Unauthorized, 409 Conflict)
    console.error('Auth Error:', error);
    errorMessage.value = error.response?.data?.message || 'Authentication failed. Please try again.';
  } finally {
    isLoading.value = false;
  }
};
</script>

<style scoped>
.auth-container {
  max-width: 400px;
  margin: 50px auto;
  padding: 20px;
  border: 1px solid #ccc;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  background-color: #f9f9f9;
}

h2 {
  text-align: center;
  color: #333;
  margin-bottom: 20px;
}

.form-group {
  margin-bottom: 15px;
}

label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
}

.form-group input {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  box-sizing: border-box; /* Ensures padding doesn't affect total width */
}

button {
  width: 100%;
  padding: 10px;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  transition: background-color 0.3s;
}

button:hover {
  background-color: #0056b3;
}

.toggle-mode {
  text-align: center;
  margin-top: 15px;
  font-size: small;
}

.toggle-mode a {
  color: #007bff;
  text-decoration: none;
}

.error-message {
  color: red;
  text-align: center;
  margin-top: 10px;
  padding: 8px;
  background-color: #ffeaea;
  border: 1px solid #f00;
  border-radius: 4px;
}
</style>