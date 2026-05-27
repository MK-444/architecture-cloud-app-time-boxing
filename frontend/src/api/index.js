const BASE = "";

async function request(method, path, body) {
  const opts = {
    method,
    headers: { "Content-Type": "application/json" },
  };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(`${BASE}${path}`, opts);
  const data = await res.json();
  // surface backend errors
  if (data.uuAppErrorMap) {
    const errors = Object.values(data.uuAppErrorMap).filter(
      (e) => e.type === "ERROR"
    );
    if (errors.length) throw new Error(errors[0].message);
  }
  return data;
}

// ── TimeBlock ────────────────────────────────────────────────────────────────
export const timeBlockApi = {
  create: (body) => request("POST", "/timeBlock/create", body),
  get: (id) => request("GET", `/timeBlock/get?id=${id}`),
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request("GET", `/timeBlock/list${qs ? "?" + qs : ""}`);
  },
  update: (body) => request("POST", "/timeBlock/update", body),
  delete: (id) => request("POST", "/timeBlock/delete", { id }),
};

// ── Task ─────────────────────────────────────────────────────────────────────
export const taskApi = {
  create: (body) => request("POST", "/task/create", body),
  get: (id) => request("GET", `/task/get?id=${id}`),
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request("GET", `/task/list${qs ? "?" + qs : ""}`);
  },
  update: (body) => request("POST", "/task/update", body),
  delete: (id) => request("POST", "/task/delete", { id }),
};
