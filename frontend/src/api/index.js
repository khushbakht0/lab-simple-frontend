const BASE_URL = '/api';

export async function apiSignup(data) {
  const res = await fetch(`${BASE_URL}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function apiSignin(data) {
  const res = await fetch(`${BASE_URL}/auth/signin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function apiGetPieChart() {
  const token = localStorage.getItem('token');
  const res = await fetch(`${BASE_URL}/emissions/pie-chart`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return res.json();
} 
