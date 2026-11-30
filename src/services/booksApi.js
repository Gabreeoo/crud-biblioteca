const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3001/api/livros";

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    let message = `Erro na requisição (${response.status})`;
    try {
      const data = await response.json();
      if (data?.error) message = data.error;
    } catch {}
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
