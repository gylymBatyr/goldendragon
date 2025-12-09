import { createApp } from 'vue'
import App from './App.vue'
import './index.css'
import router from './router';
import { createPinia } from 'pinia'
import useAuthStore from '@/stores/auth'

const app = createApp(App);
const pinia = createPinia() // Create the Pinia instance

// 2. Tell the app to use the router
app.use(pinia) // Install Pinia on the Vue app
app.use(router);


const authStore = useAuthStore()
authStore.fetchUser()
// 3. Mount the app
app.mount('#app');






