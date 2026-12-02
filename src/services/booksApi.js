import { getAccessToken } from "./authStorage";
import { refreshSession } from "./usersApi";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3001/api/livros";

async function request(url, options = {}, allowRetry = true) {
  const token = getAccessToken();
  const response = await fetch(url, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  });

  if (response.status === 401 && allowRetry) {
    const refreshed = await refreshSession().catch(() => null);
    if (refreshed?.accessToken) {
      return request(url, options, false);
    }
  }

  if (!response.ok) {
    let message = `Erro na requisição (${response.status})`;
    const data = await response.json().catch(() => null);
    if (data?.error) message = data.error;
    throw new Error(message);
  }

  return response.json();
}

export function getBooks() {
  return request(API_URL);
}

export function createBook(bookData) {
  return request(API_URL, {
    method: "POST",
    body: JSON.stringify(bookData),
  });
}

export function updateBook(id, bookData) {
  return request(`${API_URL}/${id}`, {
    method: "PUT",
    body: JSON.stringify(bookData),
  });
}

export function deleteBook(id) {
  return request(`${API_URL}/${id}`, {
    method: "DELETE",
  });
}
