import { updateLeadStatus } from '@/lib/crm';

export async function PATCH(req: Request) {
  try {
    const { phone, status } = await req.json();
    await updateLeadStatus(phone, status);
    return Response.json({ success: true });
  } catch (error) {
    console.error("CRM Update Error:", error);
    return Response.json({ error: "Failed to update CRM status" }, { status: 500 });
  }
}
