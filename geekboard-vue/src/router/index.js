import { createRouter, createWebHistory } from 'vue-router';
// Import your components
import AuthPage from '@/components/AuthPage.vue';
import AdminDashboard from "@/components/AdminDashboard.vue";
import TopicsPage from "@/components/TopicsPage.vue";
import TopicDetailPage from "@/components/TopicDetailPage.vue";
import useAuthStore from '@/stores/auth'
// Assuming you have a Dashboard or Home page component
// import HomePage from '../components/HomePage.vue';

// 1. Define Route Records
// Each object maps a URL path to a component.
const routes = [
    {
        path: '/topics',
        name: 'TopicsList',
        component: TopicsPage,
    },
    {
        // A dynamic route for when you click a topic
        path: '/topics/:topicId',
        name: 'TopicDetail',
        // You would create this component next
        component: () => TopicDetailPage,
        props: true // Pass topicId as a prop
    },
    // {
    //     path: '/',
    //     name: 'Home',
    //     component: HomePage,
    //     // Add logic later to redirect to /login if not authenticated
    // },
    {
        path: '/login',
        name: 'Login',
        component: AuthPage, // This will show your AuthPage component
    },
    {
        path: '/register',
        name: 'Register',
        // You can point both /login and /register to the same AuthPage component
        // and use the URL to determine the initial mode (isLogin.value)
        component: AuthPage,
    },
    // Catch-all 404 route
    {
        path: '/:pathMatch(.*)*',
        name: 'NotFound',
        component: { template: '<h2>404 Page Not Found</h2>' }
    },
    {
        path: '/dashboard',
        name: 'Dashboard',
        component: AdminDashboard,

        props: route => {
            const authStore = useAuthStore() // Access your global state

            return {
                // Pass the actual values to the component
                currentUser: authStore.user, // Get user from store
                token: authStore.authToken // Get token from store
            }
        },
    }
];

// 2. Create the Router Instance
const router = createRouter({
    // Use HTML5 history mode (requires server setup but is cleaner)
    history: createWebHistory(),
    routes, // Pass the array of routes
});

router.beforeEach(async (to, from, next) => {
    const authStore = useAuthStore();

    // 1. Check if the token exists but user data is missing
    if (authStore.isAuthenticated && !authStore.user) {
        await authStore.fetchUser(); // Load user data
    }

    // 2. Check if the route requires authentication and redirect if not logged in
    if (to.meta.requiresAuth && !authStore.isAuthenticated) {
        next('/login');
    } else {
        next();
    }
});

// 3. Export the Router
export default router;
