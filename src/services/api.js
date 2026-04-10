import axios from 'axios';

// Configuration de base d'axios
const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token JWT à chaque requête
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les erreurs d'authentification
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expiré ou invalide
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ========== AUTHENTIFICATION ==========
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getCurrentUser: () => API.get('/auth/me'),
};

// ========== UTILISATEURS ==========
export const usersAPI = {
  search: (query) => API.get(`/users/search?q=${query}`),
  getProfile: (userId) => API.get(`/users/${userId}`),
};

// ========== AMIS ==========
export const friendsAPI = {
  getFriends: () => API.get('/friends'),
  getPendingRequests: () => API.get('/friends/requests/pending'),
  sendRequest: (receiverId) => API.post('/friends/request', { receiver_id: receiverId }),
  acceptRequest: (requestId) => API.put(`/friends/request/${requestId}/accept`),
  rejectRequest: (requestId) => API.put(`/friends/request/${requestId}/reject`),
  removeFriend: (friendId) => API.delete(`/friends/${friendId}`),
  blockFriend: (friendId) => API.put(`/friends/${friendId}/block`),
  unblockFriend: (friendId) => API.put(`/friends/${friendId}/unblock`),
  getBlockedUsers: () => API.get('/friends/blocked'),
};

// ========== CHAT ==========
export const chatAPI = {
  getDirectMessages: (friendId) => API.get(`/chat/direct/${friendId}/messages`),
  sendDirectMessage: (friendId, content) => API.post(`/chat/direct/${friendId}/messages`, { content }),
  createGroup: (name, members) => API.post('/chat/groups', { name, members }),
  getGroups: () => API.get('/chat/groups'),
  getGroupMessages: (groupId) => API.get(`/chat/groups/${groupId}/messages`),
  sendGroupMessage: (groupId, content) => API.post(`/chat/groups/${groupId}/messages`, { content }),
};

// ========== ARTICLES ==========
export const articlesAPI = {
  getFeed: () => API.get('/articles'),
  getMyArticles: () => API.get('/articles/my'),
  getArticle: (articleId) => API.get(`/articles/${articleId}`),
  createArticle: (data) => API.post('/articles', data),
  updateArticle: (articleId, data) => API.put(`/articles/${articleId}`, data),
  deleteArticle: (articleId) => API.delete(`/articles/${articleId}`),
  
  // Commentaires
  getComments: (articleId) => API.get(`/articles/${articleId}/comments`),
  createComment: (articleId, data) => API.post(`/articles/${articleId}/comments`, data),
  deleteComment: (commentId) => API.delete(`/comments/${commentId}`),
  
  // Réactions
  getReactions: (articleId) => API.get(`/articles/${articleId}/reactions`),
  createReaction: (articleId, data) => API.post(`/articles/${articleId}/reactions`, data),
  getMyReaction: (articleId) => API.get(`/articles/${articleId}/reactions/mine`),
};

// ========== SANTÉ ==========
export const healthAPI = {
  check: () => API.get('/health'),
};

export default API;
