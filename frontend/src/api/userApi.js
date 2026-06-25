import axiosInstance from "./axiosInstance";

export const userApi = {
  // POST /api/users/signup (multipart/form-data)
  signup: (formData) =>
    axiosInstance.post("/users/signup", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  // POST /api/users/login
  login: (data) =>
    axiosInstance.post("/users/login", data),

  // POST /api/users/logout
  logout: () =>
    axiosInstance.post("/users/logout"),

  // GET /api/users/authenticate
  getAuthenticatedUser: () =>
    axiosInstance.get("/users/authenticate"),

  // PUT /api/users/:id (multipart/form-data)
  updateUser: (id, formData) =>
    axiosInstance.put(`/users/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  // DELETE /api/users/:id
  deleteUser: (id) =>
    axiosInstance.delete(`/users/${id}`),
};