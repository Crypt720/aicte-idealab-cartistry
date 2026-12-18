import { apiRequest, simulateLatency } from './apiClient';

const LOCAL_ENQUIRIES_KEY = 'cartistry_submitted_enquiries_v1';

function readLocalSubmissions() {
  try {
    const raw = localStorage.getItem(LOCAL_ENQUIRIES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalSubmission(enquiry) {
  try {
    const existing = readLocalSubmissions();
    localStorage.setItem(LOCAL_ENQUIRIES_KEY, JSON.stringify([enquiry, ...existing].slice(0, 20)));
  } catch {
    // Ignore storage issues
  }
}

export async function submitEnquiry({ customer, items, totalEstimatedPrice }) {
  try {
    const data = await apiRequest('/enquiries', {
      method: 'POST',
      body: JSON.stringify({ customer, items, totalEstimatedPrice }),
    });
    if (data?.enquiry) {
      saveLocalSubmission(data.enquiry);
      return data;
    }
  } catch {
    // Graceful local fallback when Express server is offline
  }

  await simulateLatency(320);
  const referenceCode = `CRT-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  const enquiry = {
    referenceCode,
    customer,
    items,
    totalEstimatedPrice,
    status: 'New',
    createdAt: new Date().toISOString(),
  };
  saveLocalSubmission(enquiry);
  return { enquiry, source: 'local-fallback' };
}

export async function getEnquiries() {
  try {
    const data = await apiRequest('/enquiries');
    if (Array.isArray(data?.items)) {
      return data;
    }
  } catch {
    // Graceful fallback
  }

  await simulateLatency(140);
  return { items: readLocalSubmissions(), source: 'local-fallback' };
}
