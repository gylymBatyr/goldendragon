// src/services/apiService.js (Example)
import axios from 'axios';

const BASE_URL = 'http://localhost:8080'; // Replace with your actual {{BASE_URL}}

const api = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Utility to create authenticated config for admin actions
const getAuthHeaders = (token) => ({
    headers: { 'Authorization': `Bearer ${token}` }
});

export const registerUser = (userData) => api.post('/users', userData);
export const loginUser = (credentials) => api.post('/login', credentials);
export const getUserByToken = (token) => {
    // 💡 Use api.get() for fetching user profile data
    // 💡 Use the appropriate endpoint for getting the current user (e.g., /api/me)
    return api.get('/user', {
        headers: {
            // The Authorization header format is crucial: "Bearer <token>"
            'Authorization': `Bearer ${token}`
        }
    });
};

// ----------------------------------------------------
// II. TOPICS MANAGEMENT (CRUD)
// ----------------------------------------------------
/**
 * Fetches all topics.
 * GET /topics (assuming a public/list endpoint) or /admin/topics
 */

export const getTopics = () => {
    return api.get('/topics');
};

/**
 * Creates a new topic.
 * POST /admin/topics
 */
export const createTopic = (token, topicData) => {
    return api.post('/admin/topics', topicData, getAuthHeaders(token));
};

/**
 * Updates an existing topic.
 * PUT /admin/topics/:id
 */
export const updateTopic = (token, topicId, topicData) => {
    return api.put(`/admin/topics/${topicId}`, topicData, getAuthHeaders(token));
};

/**
 * Deletes a topic.
 * DELETE /admin/topics/:id
 */
export const deleteTopic = (token, topicId) => {
    return api.delete(`/admin/topics/${topicId}`, getAuthHeaders(token));
};

export const searchTopics = (query) => {
    // Axios automatically URL-encodes the query parameter.
    return api.get('/topics/search', {
        params: {
            q: query
        }
    });
};
// ----------------------------------------------------
// III. POST TYPES MANAGEMENT (CRUD)
// ----------------------------------------------------

/**
 * Fetches all post types.
 * GET /admin/post-types
 */
export const getPostTypes = (token) => {
    return api.get('/post-types');
};

/**
 * Creates a new post type.
 * POST /admin/post-types
 */
export const createPostType = (token, typeData) => {
    return api.post('/admin/post-types', typeData, getAuthHeaders(token));
};

/**
 * Updates an existing post type.
 * PUT /admin/post-types/:id
 */
export const updatePostType = (token, typeId, typeData) => {
    return api.put(`/admin/post-types/${typeId}`, typeData, getAuthHeaders(token));
};

/**
 * Deletes a post type.
 * DELETE /admin/post-types/:id
 */
export const deletePostType = (token, typeId) => {
    return api.delete(`/admin/post-types/${typeId}`, getAuthHeaders(token));
};

export const getPostsByTopic = (token, topicId)=>{
    return api.get(`/topics/${topicId}/posts`, getAuthHeaders(token));
}