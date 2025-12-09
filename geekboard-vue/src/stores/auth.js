// src/stores/auth.js

import { defineStore } from 'pinia';
import {getUserByToken, loginUser} from '@/services/apiService';

// Use a unique ID for your store, typically the file name
const useAuthStore = defineStore('auth', {

    /**
     * 1. STATE: The central data repository for the store.
     * It is defined as a function that returns the initial state object.
     */
    state: () => ({
        // Initialize user to null or an empty object
        user: null,
        // Initialize token to null or read it from local storage if needed
        token: localStorage.getItem('authToken') || null,
    }),

    /**
     * 2. GETTERS (Optional): Computed properties for your store's state.
     * Useful for deriving new state or checking login status.
     */
    getters: {
        // Check if the user is authenticated (e.g., if the token exists)
        isAuthenticated: (state) => !!state.token,
        // A simplified user getter
        currentUser: (state) => state.user,
    },

    /**
     * 3. ACTIONS: Methods used to modify the state.
     * These are where you handle logic like API calls.
     */
    actions: {
        // Action to handle a successful login
        async login(token, userData) {
            // 1. Update state
            this.token = token;
            this.user = userData;

            // 2. Persist data (Store the token in local storage)
            localStorage.setItem('authToken', token);
        },

        // Action to handle logout
        logout() {
            // 1. Clear state
            this.token = null;
            this.user = null;

            // 2. Clear persistence
            localStorage.removeItem('authToken');

            // Optional: You might redirect the user here
            // this.router.push('/login');
        },

        // Action to fetch user data if only the token is present
        async fetchUser() {
            if (!this.token) return;

            try {
                // Replace with your actual API call to get user details

                    // const response = await fetch('/user', { headers: { Authorization: `Bearer ${this.token}` } });
                    // const userData = await response.json();
                const userData = (await getUserByToken(this.token)).data;
                // Mock Data for example:
                // const userData = { id: 1, name: 'Admin User', role: 'admin' };

                this.user = userData;
            } catch (error) {
                console.error('Failed to fetch user:', error);
                this.logout(); // Logout if token is invalid
            }
        }
    }
});
export default useAuthStore