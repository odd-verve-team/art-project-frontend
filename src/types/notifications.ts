export interface NotificationItem {
  id: number;
  created_at: string;
  title: string;
  message_body: string | null;
}

export interface ContactUsRequest {
  name: string;
  email: string;
  message: string;
}

