const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://new-edunova-backend.onrender.com/api/v1";
const TOKEN_KEY = "edunova_token"
let sessionEnded = false
let expiryTimer: number | undefined
export const getToken = () => sessionStorage.getItem(TOKEN_KEY)

export const setToken = (token: string) => {
  sessionStorage.setItem(TOKEN_KEY, token)
  sessionEnded = false
  scheduleSessionExpiry()
}

export const clearToken = () => {
  sessionStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem("edunova_authenticated")
  sessionStorage.removeItem("edunova_pending_verification")
  sessionStorage.removeItem("edunova_pending_email")
  localStorage.removeItem("application_data")
  clearTimeout(expiryTimer)
}

export function handleSessionExpired(
  message = "Your session has expired. Please login again to continue."
) {
  if (sessionEnded) return 
  sessionEnded = true
  clearToken()
  window.dispatchEvent(new CustomEvent("auth-expired", { detail: { message } }))
}

function getTokenExpiry(token: string): number | null {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")
    const payload = JSON.parse(atob(base64))
    return payload.exp ? payload.exp * 1000 : null
  } catch {
    return null
  }
}

export function scheduleSessionExpiry() {
  clearTimeout(expiryTimer)
  const token = getToken()
  if (!token) return

  const exp = getTokenExpiry(token)
  if (!exp) return

  const msLeft = exp - Date.now()
  if (msLeft <= 0) {
    handleSessionExpired()
    return
  }
  expiryTimer = window.setTimeout(() => handleSessionExpired(), msLeft)
}
const REQUEST_TIMEOUT = 30000; // 30 seconds

interface ApiOptions extends RequestInit {
  auth?: boolean;
  timeout?: number;
  loadingKey?: string;
}

async function apiFetch(
  path: string,
  options: ApiOptions = {}
): Promise<any> {
  const {
    auth = true,
    headers,
    signal: externalSignal,
    timeout = REQUEST_TIMEOUT,
    loadingKey = path,
    ...rest
  } = options;

  const controller = new AbortController();
  let timedOut = false;
  let sessionExpired = false;

  const finalHeaders: Record<string, string> = {
    ...(headers as Record<string, string>),
  };

  if (rest.body && !(rest.body instanceof FormData)) {
    finalHeaders["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = getToken();

    if (token) {
      finalHeaders["Authorization"] = `Bearer ${token}`;
    }
  }

  const handleExternalAbort = () => controller.abort();

  if (externalSignal?.aborted) {
    controller.abort();
  } else {
    externalSignal?.addEventListener("abort", handleExternalAbort);
  }

  const timeoutId = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeout);

  // Tell the application that a request has started.
  window.dispatchEvent(
    new CustomEvent("edunova:request-start", {
      detail: { key: loadingKey },
    })
  );

  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      ...rest,
      headers: finalHeaders,
      signal: controller.signal,
    });

    let data: any = null;

    try {
      data = await res.json();
    } catch {
      data = null;
    }

    if (!res.ok) {
      if (res.status === 401 && auth) {
        sessionExpired = true;
        handleSessionExpired();
        throw new Error("Session expired");
      }

      throw new Error(
        data?.message ||
        data?.error ||
        data?.msg ||
        `Request failed (${res.status})`
      );
    }

    return data;
  } catch (error) {
    let message = "Something went wrong. Please try again.";

    if (timedOut) {
      message = "Request timed out. The server took too long to respond. Please try again.";
    } else if (externalSignal?.aborted) {
      message = "Request was cancelled.";
    } else if (!navigator.onLine) {
      message = "No internet connection. Please check your network and try again.";
    } else if (error instanceof Error) {
      message = error.message;
    }

    // Avoid showing a second notification for an expired session.
    if (!sessionExpired) {
      window.dispatchEvent(
        new CustomEvent("edunova:api-error", {
          detail: { message },
        })
      );
    }

    throw new Error(message);
  } finally {
    window.clearTimeout(timeoutId);

    externalSignal?.removeEventListener(
      "abort",
      handleExternalAbort
    );

    // Tell the application that this request has finished.
    window.dispatchEvent(
      new CustomEvent("edunova:request-end", {
        detail: { key: loadingKey },
      })
    );
  }
}
export function register(payload: {
  first_name: string
  last_name: string
  phone_number: string
  email: string
  password: string
  programme_name: string
}) {
  return apiFetch("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
    auth: false,
  })
}

export async function login(email: string, password: string) {
  const data = await apiFetch("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
    auth: false,
  })

  const accessToken =
    data?.data?.access_token || data?.access_token || data?.data?.token || data?.token

  if (accessToken) setToken(accessToken) 
  return data
}

export function logout() {
  return apiFetch("/auth/logout", { method: "POST" }).finally(clearToken)
}

export function verifyEmail(email: string, otp: string) {
  return apiFetch("/auth/verify-email", {
    method: "POST",
    body: JSON.stringify({ email, otp }),
    auth: false,
  })
}

export const initProfile = () =>
  apiFetch("/admission/profile", { method: "POST", body: JSON.stringify({}) })

export const getProfile = () => apiFetch("/admission/profile", { method: "GET" })

export const updateProfile = (payload: Record<string, any>) =>
  apiFetch("/admission/profile", { method: "PATCH", body: JSON.stringify(payload) })

// ---------- Documents ----------
export async function uploadDocument(file: File, documentType: string) {
  const formData = new FormData()
  formData.append("file", file)
  formData.append("document_type", documentType)
  return apiFetch("/admission/upload", { method: "POST", body: formData })
}

export async function replaceDocument(
  documentId: string,
  file: File
) {
  const formData = new FormData()
  formData.append("file", file)

  return apiFetch(
    `/admission/${documentId}/replace`,
    {
      method: "POST",
      body: formData,
    }
  )
}

// ---------- Applications ----------
export const createApplication = (programmeName: string) =>
  apiFetch("/admission/applications", {
    method: "POST",
    body: JSON.stringify({ programme_name: programmeName }),
  })

export const getApplications = () =>
  apiFetch("/admission/applications", { method: "GET" })

export const submitApplication = (applicationId: string) =>
  apiFetch(`/admission/applications/${applicationId}/submit`, { method: "POST" })

export const acceptAdmission = (applicationId: string) =>
  apiFetch(`/admission/applications/${applicationId}/accept`, { method: "POST" })

// ---------- Finance ----------
export const getInvoices = () => apiFetch("/finance/invoices", { method: "GET" })

export const initializeInvoicePayment = (invoiceId: string) =>
  apiFetch(`/finance/invoices/${invoiceId}/initialize`, {
    method: "POST",
    body: JSON.stringify({ payment_gateway: "paystack" }),
  })

export const verifyPayment = (reference: string) =>
  apiFetch(`/finance/transactions/${reference}/verify`, { method: "POST" })

// ---------- Payment History ----------

export const getTransactions = () =>
  apiFetch("/finance/transactions", {
    method: "GET",
  })

export const getTransactionDetails = (transactionId: string) =>
  apiFetch(`/finance/transactions/${transactionId}`, {
    method: "GET",
  })
export async function downloadTransactionReceipt(
  transactionId: string
): Promise<Blob> {
  const path = `/finance/transactions/${transactionId}/receipt`
  const controller = new AbortController()
  let timedOut = false
  let sessionExpired = false

  const timeoutId = window.setTimeout(() => {
    timedOut = true
    controller.abort()
  }, REQUEST_TIMEOUT)

  window.dispatchEvent(
    new CustomEvent("edunova:request-start", {
      detail: { key: path },
    })
  )

  try {
    const token = getToken()

    if (!token) {
      throw new Error("Please login to download your receipt.")
    }

    const response = await fetch(`${BASE_URL}${path}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    })

    if (!response.ok) {
      let errorData: any = null

      try {
        errorData = await response.json()
      } catch {
        errorData = null
      }

      if (response.status === 401) {
        sessionExpired = true
        handleSessionExpired()
        throw new Error("Session expired")
      }

      throw new Error(
        errorData?.message ||
        errorData?.error ||
        `Receipt download failed (${response.status})`
      )
    }

    return await response.blob()
  } catch (error) {
    let message = "Unable to download receipt. Please try again."

    if (timedOut) {
      message = "Receipt download timed out. Please try again."
    } else if (!navigator.onLine) {
      message = "No internet connection. Please check your connection."
    } else if (error instanceof Error) {
      message = error.message
    }

    if (!sessionExpired) {
      window.dispatchEvent(
        new CustomEvent("edunova:api-error", {
          detail: { message },
        })
      )
    }

    throw new Error(message)
  } finally {
    window.clearTimeout(timeoutId)

    window.dispatchEvent(
      new CustomEvent("edunova:request-end", {
        detail: { key: path },
      })
    )
  }
}
// ---------- Notifications ----------
export const getNotifications = () =>
  apiFetch("/admission/notifications", { method: "GET" })

export const getUnreadNotifications = () =>
  apiFetch("/admission/notifications/unread", { method: "GET" })

export const markNotificationAsRead = (notificationId: string) =>
  apiFetch(`/admission/notifications/${notificationId}/read`, { method: "PATCH" })
export const resendOtp = (email: string) =>
    apiFetch("/auth/resend-otp", {
        method: "POST",
        body: JSON.stringify({ email }),
        auth: false,
    })