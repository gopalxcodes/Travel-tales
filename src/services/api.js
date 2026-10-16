/**
 * TravelTales Frontend API Client Service
 * Communicates with the Express backend server (http://localhost:5000/api).
 * Designed with safe error handling and transparent fallback support.
 */

const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Low-level HTTP fetch wrapper
 */
async function apiRequest(endpoint, options = {}) {
  const { method = 'GET', token, body, headers = {} } = options;

  const requestHeaders = {
    'Content-Type': 'application/json',
    ...headers
  };

  if (token) {
    requestHeaders['Authorization'] = `Bearer ${token}`;
  }

  const url = `${API_BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: body ? JSON.stringify(body) : undefined
    });

    const json = await response.json().catch(() => ({}));

    if (!response.ok) {
      const error = new Error(json.message || `API request failed with status ${response.status}`);
      error.status = response.status;
      error.data = json;
      throw error;
    }

    return json;
  } catch (err) {
    // If backend server is unreachable (offline / connection refused)
    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      const offlineError = new Error('Backend server is offline or unreachable at http://localhost:5000.');
      offlineError.status = 503;
      offlineError.isOffline = true;
      throw offlineError;
    }
    throw err;
  }
}

export const api = {
  /**
   * Health and Database Connectivity Status
   */
  async getHealth() {
    return apiRequest('/health');
  },

  /**
   * Authentication
   */
  async signup(email, password, fullName = '') {
    return apiRequest('/auth/signup', {
      method: 'POST',
      body: { email, password, full_name: fullName }
    });
  },

  async login(email, password) {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password }
    });
  },

  async getMe(token) {
    return apiRequest('/auth/me', { token });
  },

  async logout() {
    return apiRequest('/auth/logout', { method: 'POST' });
  },

  /**
   * Destinations
   */
  async getDestinations(filters = {}) {
    const params = new URLSearchParams();
    if (filters.state) params.set('state', filters.state);
    if (filters.budget_tier) params.set('budget_tier', filters.budget_tier);
    if (filters.search) params.set('search', filters.search);
    if (filters.limit) params.set('limit', filters.limit);
    if (filters.offset) params.set('offset', filters.offset);

    const queryString = params.toString() ? `?${params.toString()}` : '';
    return apiRequest(`/destinations${queryString}`);
  },

  async getDestinationById(id) {
    return apiRequest(`/destinations/${encodeURIComponent(id)}`);
  },

  /**
   * Trips (User-authenticated)
   */
  async getTrips(token) {
    return apiRequest('/trips', { token });
  },

  async getTripById(id, token) {
    return apiRequest(`/trips/${id}`, { token });
  },

  async createTrip(tripData, token) {
    return apiRequest('/trips', {
      method: 'POST',
      token,
      body: tripData
    });
  },

  async updateTrip(id, tripData, token) {
    return apiRequest(`/trips/${id}`, {
      method: 'PUT',
      token,
      body: tripData
    });
  },

  async deleteTrip(id, token) {
    return apiRequest(`/trips/${id}`, {
      method: 'DELETE',
      token
    });
  },

  /**
   * Itinerary Activities (User-authenticated)
   */
  async addActivity(activityData, token) {
    return apiRequest('/activities', {
      method: 'POST',
      token,
      body: activityData
    });
  },

  async updateActivity(id, activityData, token) {
    return apiRequest(`/activities/${id}`, {
      method: 'PUT',
      token,
      body: activityData
    });
  },

  async deleteActivity(id, token) {
    return apiRequest(`/activities/${id}`, {
      method: 'DELETE',
      token
    });
  },

  /**
   * Favorites (User-authenticated)
   */
  async getFavorites(token) {
    return apiRequest('/favorites', { token });
  },

  async addFavorite(destinationId, token) {
    return apiRequest('/favorites', {
      method: 'POST',
      token,
      body: { destination_id: destinationId }
    });
  },

  async removeFavorite(destinationId, token) {
    return apiRequest(`/favorites/${encodeURIComponent(destinationId)}`, {
      method: 'DELETE',
      token
    });
  },

  /**
   * Reviews
   */
  async getReviews(destinationId) {
    const queryString = destinationId ? `?destinationId=${encodeURIComponent(destinationId)}` : '';
    return apiRequest(`/reviews${queryString}`);
  },

  async createReview(reviewData, token) {
    return apiRequest('/reviews', {
      method: 'POST',
      token,
      body: reviewData
    });
  },

  async updateReview(id, reviewData, token) {
    return apiRequest(`/reviews/${id}`, {
      method: 'PUT',
      token,
      body: reviewData
    });
  },

  async deleteReview(id, token) {
    return apiRequest(`/reviews/${id}`, {
      method: 'DELETE',
      token
    });
  }
};
