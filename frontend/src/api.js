const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:5080";

export class ApiError extends Error {
  constructor(status, message, fields = {}) {
    super(message);
    this.status = status;
    this.fields = fields; // { campo: "mensagem" }
  }
}

// ASP.NET devolve as chaves de validação em PascalCase ("Email"); normaliza para camelCase.
function normalizeFields(errors) {
  const out = {};
  for (const [k, v] of Object.entries(errors ?? {})) {
    out[k.charAt(0).toLowerCase() + k.slice(1)] = Array.isArray(v) ? v[0] : String(v);
  }
  return out;
}

export async function api(path, { method = "GET", body, token } = {}) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: body ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new ApiError(0, "Não foi possível conectar ao servidor. Verifique se a API está em execução.");
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const fields = normalizeFields(data?.errors);
    const message =
      data?.detail ||
      Object.values(fields)[0] ||
      (res.status === 401 ? "Não autorizado." : "Ocorreu um erro inesperado.");
    throw new ApiError(res.status, message, fields);
  }
  return data;
}
