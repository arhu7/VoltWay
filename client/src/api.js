async function req(method, url, body) {
  const res = await fetch('/api' + url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const api = {
  stations: (params = {}) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null)).toString();
    return req('GET', '/stations' + (qs ? `?${qs}` : ''));
  },
  summary: () => req('GET', '/stations/summary'),
  createStation: (s) => req('POST', '/stations', s),
  updateStation: (id, s) => req('PUT', `/stations/${id}`, s),
  deleteStation: (id) => req('DELETE', `/stations/${id}`),
  vehicle: () => req('GET', '/vehicle'),
  saveVehicle: (v) => req('PUT', '/vehicle', v),
  places: () => req('GET', '/places'),
  plan: (body) => req('POST', '/plan', body),
  trips: () => req('GET', '/trips'),
  saveTrip: (t) => req('POST', '/trips', t),
  deleteTrip: (id) => req('DELETE', `/trips/${id}`),
};
