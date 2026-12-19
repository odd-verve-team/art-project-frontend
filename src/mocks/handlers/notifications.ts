import { http, HttpResponse, delay } from 'msw';
import type { ContactUsRequest, NotificationItem } from '@/types/notifications';
import { getMockErrorStatus } from '../utils/mockError';

const baseURL = import.meta.env.VITE_API_BASE_URL || '';

let mockNotifications: NotificationItem[] = [
  {
    id: 1,
    created_at: '2026-10-31',
    title: 'New Order',
    message_body: 'Someone wants to buy your artwork.',
  },
  {
    id: 2,
    created_at: '2026-10-15',
    title: 'Artwork Approved',
    message_body:
      'Your artwork "Shadow of Stillness" has been approved and listed in the gallery.',
  },
  {
    id: 3,
    created_at: '2026-09-20',
    title: 'Application Received',
    message_body:
      'Your artist verification application is under review by our curators.',
  },
];

export const notificationsHandlers = [
  // 1. GET /notifications/
  http.get(`${baseURL}/notifications/`, async ({ request }) => {
    const errorStatus = getMockErrorStatus(request);
    if (errorStatus) {
      return HttpResponse.json(
        { message: `Simulated error ${errorStatus}` },
        { status: errorStatus },
      );
    }

    await delay(300);
    return HttpResponse.json(mockNotifications, { status: 200 });
  }),

  // 2. DELETE /notifications/:id/
  http.delete(`${baseURL}/notifications/:id/`, async ({ params, request }) => {
    const errorStatus = getMockErrorStatus(request);
    if (errorStatus) {
      return HttpResponse.json(
        { message: `Simulated error ${errorStatus}` },
        { status: errorStatus },
      );
    }

    await delay(200);
    const id = Number(params.id);
    const exists = mockNotifications.some((item) => item.id === id);
    if (!exists) {
      return HttpResponse.json(
        { detail: 'Notification not found.' },
        { status: 404 },
      );
    }

    mockNotifications = mockNotifications.filter((item) => item.id !== id);
    return new HttpResponse(null, { status: 204 });
  }),

  // 3. POST /notifications/buy-artwork/
  http.post(`${baseURL}/notifications/buy-artwork/`, async ({ request }) => {
    const errorStatus = getMockErrorStatus(request);
    if (errorStatus) {
      return HttpResponse.json(
        { message: `Simulated error ${errorStatus}` },
        { status: errorStatus },
      );
    }

    await delay(350);
    const body = (await request.json()) as {
      artwork?: number;
      message?: string;
    };

    if (!body?.artwork) {
      return HttpResponse.json(
        { message: 'artwork ID is required' },
        { status: 400 },
      );
    }

    const buyerNote = body.message?.trim();

    mockNotifications.unshift({
      id: Date.now(),
      created_at: new Date().toISOString().split('T')[0],
      title: 'New Purchase Request',
      message_body: buyerNote
        ? `Buyer requested artwork #${body.artwork}.\nMessage: "${buyerNote}"`
        : `Buyer requested artwork #${body.artwork}.`,
    });

    return HttpResponse.json(
      { message: 'Purchase notification sent successfully' },
      { status: 201 },
    );
  }),

  // 4. POST /notifications/become-artist/
  http.post(`${baseURL}/notifications/become-artist/`, async ({ request }) => {
    const errorStatus = getMockErrorStatus(request);
    if (errorStatus) {
      return HttpResponse.json(
        { message: `Simulated error ${errorStatus}` },
        { status: errorStatus },
      );
    }

    await delay(300);

    mockNotifications.unshift({
      id: Date.now(),
      created_at: new Date().toISOString().split('T')[0],
      title: 'Artist Application Submitted',
      message_body: 'Your application has been submitted to administrators.',
    });

    return HttpResponse.json(
      { message: 'Artist application submitted successfully' },
      { status: 201 },
    );
  }),

  // 5. POST /notifications/contact/
  http.post(`${baseURL}/notifications/contact/`, async ({ request }) => {
    const errorStatus = getMockErrorStatus(request);
    if (errorStatus) {
      return HttpResponse.json(
        { message: `Simulated error ${errorStatus}` },
        { status: errorStatus },
      );
    }

    await delay(300);
    const body = (await request.json()) as Partial<ContactUsRequest>;
    if (!body?.name?.trim() || !body?.email?.trim() || !body?.message?.trim()) {
      return HttpResponse.json(
        { detail: 'Name, email, and message are required.' },
        { status: 400 },
      );
    }

    return HttpResponse.json(
      { detail: 'Message received.' },
      { status: 200 },
    );
  }),
];
