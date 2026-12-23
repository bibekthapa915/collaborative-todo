const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers
    }
  });

  const data = response.status === 204 ? null : await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data?.message || "The request could not be completed.");
    error.status = response.status;
    throw error;
  }
  return data;
}

export const api = {
  register: (values) => request("/auth/register", {
    method: "POST", body: JSON.stringify(values)
  }),
  login: (values) => request("/auth/login", {
    method: "POST", body: JSON.stringify(values)
  }),
  logout: () => request("/auth/logout", { method: "POST" }),
  me: () => request("/auth/me"),
  getTasks: (filter = "all") => {
    const query = filter === "all" ? "" : `?completed=${filter === "completed"}`;
    return request(`/tasks${query}`);
  },
  createTask: (values) => request("/tasks", {
    method: "POST", body: JSON.stringify(values)
  }),
  updateTask: (id, values) => request(`/tasks/${id}`, {
    method: "PATCH", body: JSON.stringify(values)
  }),
  deleteTask: (id) => request(`/tasks/${id}`, { method: "DELETE" })
};
