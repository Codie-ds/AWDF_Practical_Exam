const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message, status = 0, data = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

export async function apiRequest(endpoint, options = {}) {
  const { authRequired = false, headers: customHeaders, ...requestOptions } = options;
  const token = localStorage.getItem("swiftparcel_token");
  let response;
  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...requestOptions,
      headers: {
        ...(requestOptions.body ? { "Content-Type": "application/json" } : {}),
        ...(authRequired && token ? { Authorization: `Bearer ${token}` } : {}),
        ...customHeaders,
      },
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError("Cannot reach SwiftParcel. Check that the backend is running on port 8000.");
  }
  const data = await response.json().catch(() => ({}));
  if (authRequired && response.status === 401) {
    window.dispatchEvent(new Event("swiftparcel:session-expired"));
  }
  return { response, data };
}
