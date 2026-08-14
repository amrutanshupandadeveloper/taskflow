const API_BASE = '/api';

/**
 * Custom API Client wrapper with robust error handling.
 */
async function fetchAPI(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const errorMessage = data?.message || `Server error (${response.status})`;
      throw new Error(errorMessage);
    }

    return data;
  } catch (err) {
    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      throw new Error('Network error: Unable to connect to backend server.');
    }
    throw err;
  }
}

export const api = {
  // Fetch full board with columns and tasks
  getBoard: (priority = 'All', search = '') => {
    const params = new URLSearchParams();
    if (priority && priority !== 'All') params.append('priority', priority);
    if (search && search.trim()) params.append('search', search.trim());
    return fetchAPI(`/board?${params.toString()}`);
  },

  // Create new task
  createTask: (taskData) => {
    return fetchAPI('/tasks', {
      method: 'POST',
      body: JSON.stringify(taskData),
    });
  },

  // Update task title, description, priority
  updateTask: (id, taskData) => {
    return fetchAPI(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(taskData),
    });
  },

  // Move task to another column
  moveTask: (id, column_id) => {
    return fetchAPI(`/tasks/${id}/move`, {
      method: 'PATCH',
      body: JSON.stringify({ column_id }),
    });
  },

  // Delete task
  deleteTask: (id) => {
    return fetchAPI(`/tasks/${id}`, {
      method: 'DELETE',
    });
  },

  // Analytics Query 1
  getTasksCountPerColumn: () => {
    return fetchAPI('/analytics/tasks-per-column');
  },

  // Analytics Query 2
  getTasksByPriority: (priority) => {
    return fetchAPI(`/tasks/filtered-by-priority?priority=${priority}`);
  }
};
