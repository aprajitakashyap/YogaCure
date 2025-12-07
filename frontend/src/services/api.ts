const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// ============================================
// HELPER FUNCTIONS
// ============================================
// Determine which portal we're in based on the port
const getPortalType = (): string => {
  const port = window.location.port;
  if (port === '5174') return 'admin';
  if (port === '5175') return 'trainer';
  return 'user';
};

// Use different localStorage keys for different portals
const getTokenKey = (): string => {
  const portal = getPortalType();
  return `auth_token_${portal}`;
};

// Use sessionStorage for session-based tokens (expires when browser/tab closes)
// Token also expires after 24 hours even if session stays open
export const getToken = (): string | null => sessionStorage.getItem(getTokenKey());

export const setAuthToken = (token: string): void => {
  sessionStorage.setItem(getTokenKey(), token);
  window.dispatchEvent(new Event('authTokenUpdated'));
};

export const removeAuthToken = (): void => {
  sessionStorage.removeItem(getTokenKey());
};

// ============================================
// CORE API REQUEST WRAPPER WITH RETRY LOGIC
// ============================================
const apiRequest = async <T = any>(
  endpoint: string,
  options: RequestInit = {},
  retries = 3,
  retryDelay = 300
): Promise<T> => {
  const token = getToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    // Handle 429 Too Many Requests with exponential backoff
    if (response.status === 429 && retries > 0) {
      console.warn(`Rate limited (429). Retrying in ${retryDelay}ms... (${retries} retries left)`);
      await new Promise(resolve => setTimeout(resolve, retryDelay));
      return apiRequest<T>(endpoint, options, retries - 1, retryDelay * 2);
    }

    if (!response.ok) {
      let errorMessage = `Error: ${response.status}`;
      try {
        const json = await response.json();
        errorMessage = json.error || json.message || errorMessage;
      } catch {
        // Ignore JSON parse errors
      }

      if (response.status === 401) {
        removeAuthToken();
        window.location.href = '/auth';
      }

      throw new Error(errorMessage);
    }

    try {
      return await response.json();
    } catch {
      return {} as T;
    }
  } catch (error) {
    // Network error or other fetch failure
    throw error;
  }
};

// ============================================
// TYPE DEFINITIONS
// ============================================
export interface Exercise {
  name: string;
  type: string;
  duration?: number;
  instructions?: string;
  difficulty?: string;
}

export interface Plan {
  id: string;
  name: string;
  amount: number;
  features: string[];
}

export interface Subscription {
  _id?: string;
  plan: string;
  status: string;
  startDate?: string;
  endDate?: string;
  amount?: number;
  autoRenew?: boolean;
}

export interface Routine {
  _id: string;
  title: string;
  description?: string;
  category?: string;
  purpose?: string;
  recommendedFor?: string[];
  difficulty?: string;
  duration?: number;
  isActive: boolean;
  targetAreas?: string[];
  exercises?: Exercise[];
  createdAt: string;
  user?: string;
}

export interface Profile {
  _id: string;
  user: string;
  age?: number;
  gender?: string;
  height_cm?: number;
  weight_kg?: number;
  occupation?: string;
  createdAt: string;
  updatedAt: string;
}

export interface HealthData {
  _id: string;
  user: string;
  lifestyle?: any;
  medical?: any;
  pain?: any;
  goals?: any;
}

export interface Progress {
  _id: string;
  user: string;
  routine?: string | Routine;
  date: string;
  completed: boolean;
  painLevel?: number;
  notes?: string;
  duration?: number;
  exercisesCompleted?: number;
}

// ============================================
// AUTH API
// ============================================
export const authAPI = {
  register: async (name: string, email: string, password: string, role?: string) => {
    const data = await apiRequest<{ user: any; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, role }),
    });
    if (data.token) setAuthToken(data.token);
    return data;
  },

  login: async (email: string, password: string) => {
    const data = await apiRequest<{ user: any; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (data.token) setAuthToken(data.token);
    return data;
  },

  logout: () => {
    removeAuthToken();
  },

  forgotPassword: (email: string) =>
    apiRequest('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  resetPassword: (token: string, password: string) =>
    apiRequest('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, password }),
    }),
};

// ============================================
// PROFILE API
// ============================================
export const profileAPI = {
  getProfile: () => apiRequest<Profile>('/profiles'),

  updateProfile: (data: Partial<Profile>) =>
    apiRequest<Profile>('/profiles', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  getHealthData: () => apiRequest<HealthData>('/profiles/health'),

  updateHealthData: (data: Partial<HealthData>) =>
    apiRequest<HealthData>('/profiles/health', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  completeOnboarding: () =>
    apiRequest('/profiles/complete-onboarding', {
      method: 'POST',
    }),
};

// ============================================
// ROUTINE API
// ============================================
export const routineAPI = {
  getRoutines: (isActive?: boolean) => {
    const query = isActive !== undefined ? `?isActive=${isActive}` : '';
    return apiRequest<Routine[]>(`/routines${query}`);
  },

  getRoutine: (id: string) => apiRequest<Routine>(`/routines/${id}`),

  createRoutine: (data: Partial<Routine>) =>
    apiRequest<Routine>('/routines', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateRoutine: (id: string, data: Partial<Routine>) =>
    apiRequest<Routine>(`/routines/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteRoutine: (id: string) =>
    apiRequest(`/routines/${id}`, {
      method: 'DELETE',
    }),
};

// ============================================
// RECOMMENDATIONS API
// ============================================
export const recommendationsAPI = {
  getRecommendations: () => apiRequest<Routine[]>('/routines/recommendations'),
};

// ============================================
// SUBSCRIPTION API
// ============================================
export const subscriptionAPI = {
  getSubscription: () =>
    apiRequest<{ subscription: Subscription; plan: Plan; isPremium: boolean }>('/subscriptions'),

  getPlans: () => apiRequest<{ plans: Plan[] }>('/subscriptions/plans'),

  checkAccess: (feature?: string) => {
    const query = feature ? `?feature=${feature}` : '';
    return apiRequest<{ hasAccess: boolean; plan: string; subscription: Subscription }>(
      `/subscriptions/check-access${query}`
    );
  },

  activateSubscription: (data: { plan: string; paymentMethod?: string }) =>
    apiRequest('/subscriptions/activate', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  cancelSubscription: () =>
    apiRequest('/subscriptions/cancel', {
      method: 'POST',
    }),
};

// ============================================
// PROGRESS API
// ============================================
export interface ProgressStats {
  totalSessions: number;
  totalDuration: number;
  avgPain: number | null;
  routinesCompleted: number;
}

export const progressAPI = {
  getProgress: (routineId?: string, startDate?: string, endDate?: string) => {
    const params = new URLSearchParams();
    if (routineId) params.append('routineId', routineId);
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiRequest<Progress[]>(`/progress${query}`);
  },

  getStats: (startDate?: string, endDate?: string) => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiRequest<ProgressStats>(`/progress/stats${query}`);
  },

  createProgress: (data: Partial<Progress>) =>
    apiRequest<Progress>('/progress', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateProgress: (id: string, data: Partial<Progress>) =>
    apiRequest<Progress>(`/progress/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteProgress: (id: string) =>
    apiRequest(`/progress/${id}`, {
      method: 'DELETE',
    }),
};

// ============================================
// ANALYTICS API
// ============================================
export const analyticsAPI = {
  getProgressInsights: (days?: number) => {
    const query = days ? `?days=${days}` : '';
    return apiRequest(`/analytics/progress-insights${query}`);
  },

  getHealthScore: () => apiRequest('/analytics/health-score'),
};

// ============================================
// YOGA POSES API
// ============================================
export const yogaPosesAPI = {
  getAllPoses: (params?: {
    difficulty?: string;
    type?: string;
    search?: string;
    limit?: number;
  }) => {
    const queryParams = new URLSearchParams();
    if (params?.difficulty) queryParams.append('difficulty', params.difficulty);
    if (params?.type) queryParams.append('type', params.type);
    if (params?.search) queryParams.append('search', params.search);
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';
    return apiRequest(`/yoga-poses${query}`);
  },

  searchPoses: (query: string) =>
    apiRequest(`/yoga-poses/search?q=${encodeURIComponent(query)}`),

  getPosesByDifficulty: (difficulty: string) =>
    apiRequest(`/yoga-poses/difficulty/${difficulty}`),

  getPosesByType: (type: string) => apiRequest(`/yoga-poses/type/${type}`),

  getPosesForRoutine: (criteria?: {
    difficulty?: string;
    type?: string;
    targetAreas?: string[];
    limit?: number;
  }) => {
    const queryParams = new URLSearchParams();
    if (criteria?.difficulty) queryParams.append('difficulty', criteria.difficulty);
    if (criteria?.type) queryParams.append('type', criteria.type);
    if (criteria?.targetAreas) {
      criteria.targetAreas.forEach((area) => queryParams.append('targetAreas', area));
    }
    if (criteria?.limit) queryParams.append('limit', criteria.limit.toString());
    const query = queryParams.toString() ? `?${queryParams.toString()}` : '';
    return apiRequest(`/yoga-poses/for-routine${query}`);
  },
};

// ============================================
// TRAINER API
// ============================================
export const trainerAPI = {
  getStats: () => apiRequest('/trainer/stats'),

  getUsers: (page?: number, limit?: number) => {
    const params = new URLSearchParams();
    if (page) params.append('page', page.toString());
    if (limit) params.append('limit', limit.toString());
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiRequest(`/trainer/users${query}`);
  },

  getUserDetails: (id: string) => apiRequest(`/trainer/users/${id}`),

  getAllRoutines: (page?: number, limit?: number) => {
    const params = new URLSearchParams();
    if (page) params.append('page', page.toString());
    if (limit) params.append('limit', limit.toString());
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiRequest(`/trainer/routines${query}`);
  },

  createRoutineForUser: (data: {
    userId: string;
    title: string;
    description?: string;
    exercises?: Exercise[];
    targetAreas?: string[];
    difficulty?: string;
    duration?: number;
    isActive?: boolean;
  }) =>
    apiRequest('/trainer/routines', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateRoutine: (id: string, data: Partial<Routine>) =>
    apiRequest(`/trainer/routines/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteRoutine: (id: string) =>
    apiRequest(`/trainer/routines/${id}`, {
      method: 'DELETE',
    }),

  cleanupOrphanedRoutines: () =>
    apiRequest('/trainer/routines/cleanup', {
      method: 'POST',
    }),

  getUserProgress: (userId: string, startDate?: string, endDate?: string) => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiRequest(`/trainer/users/${userId}/progress${query}`);
  },

  getUserProgressStats: (userId: string, startDate?: string, endDate?: string) => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiRequest(`/trainer/users/${userId}/progress/stats${query}`);
  },

  getAnalytics: (days?: number) => {
    const query = days ? `?days=${days}` : '';
    return apiRequest(`/trainer/analytics${query}`);
  },
};

// ============================================
// ADMIN API
// ============================================
export const adminAPI = {
  getStats: () => apiRequest('/admin/stats'),

  getUsers: (page?: number, limit?: number) => {
    const params = new URLSearchParams();
    if (page) params.append('page', page.toString());
    if (limit) params.append('limit', limit.toString());
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiRequest(`/admin/users${query}`);
  },

  getUserDetails: (id: string) => apiRequest(`/admin/users/${id}`),

  getAllRoutines: (page?: number, limit?: number) => {
    const params = new URLSearchParams();
    if (page) params.append('page', page.toString());
    if (limit) params.append('limit', limit.toString());
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiRequest(`/admin/routines${query}`);
  },

  getAnalytics: (days?: number) => {
    const query = days ? `?days=${days}` : '';
    return apiRequest(`/admin/analytics${query}`);
  },

  deleteUser: (id: string) =>
    apiRequest(`/admin/users/${id}`, {
      method: 'DELETE',
    }),

  approveUser: (id: string) =>
    apiRequest(`/admin/users/${id}/approve`, {
      method: 'POST',
    }),

  revokeUserApproval: (id: string) =>
    apiRequest(`/admin/users/${id}/revoke-approval`, {
      method: 'POST',
    }),

  // Email whitelist management
  getEmailWhitelist: () => apiRequest('/admin/whitelist'),

  addToWhitelist: (data: { domain: string; description?: string }) =>
    apiRequest('/admin/whitelist', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  removeFromWhitelist: (id: string) =>
    apiRequest(`/admin/whitelist/${id}`, {
      method: 'DELETE',
    }),

  toggleWhitelistStatus: (id: string) =>
    apiRequest(`/admin/whitelist/${id}/toggle`, {
      method: 'PATCH',
    }),

  // Subscription management
  getAllSubscriptions: (status?: string, plan?: string) => {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (plan) params.append('plan', plan);
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiRequest(`/admin/subscriptions${query}`);
  },

  approveSubscription: (id: string) =>
    apiRequest(`/admin/subscriptions/${id}/approve`, {
      method: 'POST',
    }),

  rejectSubscription: (id: string) =>
    apiRequest(`/admin/subscriptions/${id}/reject`, {
      method: 'POST',
    }),

  cancelSubscriptionAdmin: (id: string) =>
    apiRequest(`/admin/subscriptions/${id}/cancel`, {
      method: 'POST',
    }),
};

// ============================================
// HEALTH CHECK
// ============================================
export const healthCheck = () => apiRequest('/health');
