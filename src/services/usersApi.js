import { clearAccessToken, setAccessToken } from "./authStorage";

const BOOKS_API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3001/api/livros";
const API_BASE_URL = BOOKS_API_URL.replace(/\/livros\/?$/, "");
const USERS_API_URL =
  import.meta.env.VITE_USERS_API_URL || `${API_BASE_URL}/usuarios`;
const AUTH_API_URL =
  import.meta.env.VITE_AUTH_API_URL || `${API_BASE_URL}/auth`;

async function authRequest(url, options = {}) {
  const response = await fetch(url, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    let message = `Erro na requisição (${response.status})`;
    const data = await response.json().catch(() => null);
    if (data?.error) message = data.error;
    throw new Error(message);
  }

  return response.json();
}

export async function registerUser(userData) {
  const data = await authRequest(USERS_API_URL, {
    method: "POST",
    body: JSON.stringify(userData),
  });
  setAccessToken(data.accessToken);
  return data;
}

export async function loginUser(credentials) {
  const data = await authRequest(`${AUTH_API_URL}/login`, {
    method: "POST",
    body: JSON.stringify(credentials),
  });
  setAccessToken(data.accessToken);
  return data;
}

export async function refreshSession() {
  const response = await fetch(`${AUTH_API_URL}/refresh`, {
    method: "POST",
    credentials: "include",
  });

  if (!response.ok) {
    clearAccessToken();
    return null;
  }

  const data = await response.json();
  setAccessToken(data.accessToken);
  return data;
}

export async function logoutUser() {
  try {
    await fetch(`${AUTH_API_URL}/logout`, {
      method: "POST",
      credentials: "include",
    });
  } finally {
    clearAccessToken();
  }
}
