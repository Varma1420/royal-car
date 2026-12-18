/**
 * ROYAL CAR ACCESSORIES — Backend API Service Layer
 * Communicates with the Express/Prisma backend (`car-main/backend`) at `/api/v1`
 * (or fallback `http://localhost:4000/api/v1` if served without the `/api` proxy).
 */
(function () {
  "use strict";

  const cfgApi = (window.HUNTERZ_CONFIG && window.HUNTERZ_CONFIG.api) || {};
  let activeBaseUrl = cfgApi.baseUrl || "/api/v1";
  const fallbackBaseUrl = cfgApi.fallbackBaseUrl || "http://localhost:4000/api/v1";

  class ApiClientError extends Error {
    constructor(status, code, message, details) {
      super(message || "Request failed.");
      this.name = "ApiClientError";
      this.status = status;
      this.code = code || "REQUEST_FAILED";
      this.details = Array.isArray(details) ? details : [];
    }
  }

  function buildQuery(params) {
    if (!params) return "";
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== "") {
        qs.set(key, String(val));
      }
    });
    const str = qs.toString();
    return str ? "?" + str : "";
  }

  async function sendRequest(baseUrl, path, options) {
    const opts = options || {};
    const isFormData = typeof FormData !== "undefined" && opts.body instanceof FormData;
    const headers = { ...(opts.headers || {}) };
    if (!isFormData && opts.body !== undefined && !headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }

    const res = await fetch(baseUrl + path, {
      method: opts.method || "GET",
      headers,
      body: isFormData ? opts.body : opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      credentials: "include"
    });

    if (res.status === 204) return null;

    const contentType = res.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");
    const payload = isJson ? await res.json().catch(() => null) : null;

    if (!res.ok) {
      const errObj = payload && payload.error ? payload.error : null;
      throw new ApiClientError(
        res.status,
        errObj && errObj.code ? errObj.code : "HTTP_" + res.status,
        errObj && errObj.message ? errObj.message : "Request failed (" + res.status + ").",
        errObj && errObj.details ? errObj.details : []
      );
    }

    if (!isJson) {
      throw new ApiClientError(res.status || 502, "NON_JSON_RESPONSE", "Expected JSON from API.");
    }

    return payload;
  }

  async function request(path, options) {
    try {
      return await sendRequest(activeBaseUrl, path, options);
    } catch (err) {
      const shouldFallback =
        activeBaseUrl !== fallbackBaseUrl &&
        fallbackBaseUrl &&
        err instanceof ApiClientError &&
        (err.status === 404 || err.code === "NON_JSON_RESPONSE");

      if (shouldFallback) {
        const retryResult = await sendRequest(fallbackBaseUrl, path, options);
        activeBaseUrl = fallbackBaseUrl;
        return retryResult;
      }
      throw err;
    }
  }

  const API = {
    ApiClientError,
    getBaseUrl() {
      return activeBaseUrl;
    },

    health() {
      return request("/health");
    },

    products: {
      list(params) {
        return request("/products" + buildQuery(params));
      },
      getBySlug(slug) {
        return request("/products/" + encodeURIComponent(slug));
      }
    },

    auth: {
      providers() {
        return request("/auth/providers");
      },
      session() {
        return request("/auth/session");
      },
      me() {
        return request("/auth/me");
      },
      login(credentials) {
        return request("/auth/login", { method: "POST", body: credentials });
      },
      signup(data) {
        return request("/auth/signup", { method: "POST", body: data });
      },
      logout() {
        return request("/auth/logout", { method: "POST" });
      },
      googleStartUrl(nextPath) {
        return activeBaseUrl + "/auth/google/start" + buildQuery({ next: nextPath || "/" });
      }
    },

    enquiries: {
      create(data) {
        return request("/enquiries", { method: "POST", body: data });
      }
    },

    orders: {
      create(data) {
        return request("/orders", { method: "POST", body: data });
      },
      getByCode(code) {
        return request("/orders/" + encodeURIComponent(code));
      }
    },

    admin: {
      summary() {
        return request("/admin/summary");
      },
      products: {
        list(params) {
          return request("/admin/products" + buildQuery(params));
        },
        create(data) {
          return request("/admin/products", { method: "POST", body: data });
        },
        update(id, data) {
          return request("/admin/products/" + encodeURIComponent(id), { method: "PATCH", body: data });
        },
        remove(id) {
          return request("/admin/products/" + encodeURIComponent(id), { method: "DELETE" });
        }
      },
      uploads: {
        upload(files, folder) {
          const fd = new FormData();
          for (const file of files) {
            fd.append("files", file);
          }
          return request("/admin/uploads" + buildQuery({ folder: folder || "products" }), {
            method: "POST",
            body: fd
          });
        },
        remove(path) {
          return request("/admin/uploads" + buildQuery({ path }), { method: "DELETE" });
        }
      },
      orders: {
        list(params) {
          return request("/admin/orders" + buildQuery(params));
        },
        updateStatus(id, status) {
          return request("/admin/orders/" + encodeURIComponent(id), {
            method: "PATCH",
            body: { status }
          });
        }
      },
      enquiries: {
        list(params) {
          return request("/admin/enquiries" + buildQuery(params));
        },
        update(id, data) {
          return request("/admin/enquiries/" + encodeURIComponent(id), {
            method: "PATCH",
            body: data
          });
        }
      }
    }
  };

  window.ROYAL_API = API;
  window.HUNTERZ_API = API;
})();
