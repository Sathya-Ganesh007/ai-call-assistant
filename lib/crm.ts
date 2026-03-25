/**
 * CRM Integration - Handles fetching and updating lead info
 */

export async function fetchCallerFromCRM(phone: string) {
  // CRM phone lookup simulation
  // Only call CRM if configured
  if (!process.env.CRM_API_URL || !process.env.CRM_API_KEY) {
    return { name: 'Guest', role: 'customer', id: 'unknown-id', openTickets: 0, notes: 'None' };
  }

  try {
    const res = await fetch(`${process.env.CRM_API_URL}/leads?phone=${phone}`, {
      headers: { Authorization: `Bearer ${process.env.CRM_API_KEY}` }
    });
    if (!res.ok) return { name: 'Guest', role: 'customer', id: 'unknown-id', openTickets: 0, notes: 'None' };
    return res.json();
    // Result expected: { id, name, role, company, leadStatus, lastContact, notes, openTickets }
  } catch (error) {
    console.warn("CRM lookup failed:", error);
    return { name: 'Guest', role: 'customer', id: 'unknown-id', openTickets: 0, notes: 'None' };
  }
}

export async function updateLeadStatus(idOrPhone: string, status: string) {
  if (idOrPhone === 'unknown-id') return;
  
  // Simulation: in a real CRM, this would update by ID or Phone
  await fetch(`${process.env.CRM_API_URL}/leads/${idOrPhone}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${process.env.CRM_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ leadStatus: status })
  });
}

export async function bookAppointment(idOrPhone: string, datetime: string) {
  if (idOrPhone === 'unknown-id') return;

  await fetch(`${process.env.CRM_API_URL}/appointments`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.CRM_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ leadId: idOrPhone, datetime })
  });
}

export async function fetchCallTranscript(callId: string) {
  const res = await fetch(`${process.env.CRM_API_URL}/calls/${callId}/transcript`, {
    headers: { Authorization: `Bearer ${process.env.CRM_API_KEY}` }
  });
  if (!res.ok) return null;
  return res.json();
}

/**
 * Basic DateTime extraction helper
 */
export function extractDateTime(text: string): string {
  // Simple regex or keyword search fallback
  // In real systems, one would likely use a dedicated entity parser or model
  const dateStr = text.match(/\d{4}-\d{2}-\d{2} \d{2}:\d{2}/);
  return dateStr ? dateStr[0] : new Date().toISOString();
}
