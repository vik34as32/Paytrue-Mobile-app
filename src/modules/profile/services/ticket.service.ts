import { apiClient } from '@/api/api';
import type { ApiResponse } from '@/types/api';
import type {
  CreateTicketPayload,
  SupportTicket,
} from '@/modules/profile/types';
import { getErrorMessage } from '@/utils/error';

type JsonMap = Record<string, unknown>;

const unwrap = <T>(response: { data: ApiResponse<T> | T }): T => {
  const body = response.data as ApiResponse<T> & T;
  if (
    body &&
    typeof body === 'object' &&
    'data' in body &&
    (body as ApiResponse<T>).data !== undefined
  ) {
    return (body as ApiResponse<T>).data as T;
  }
  return body as T;
};

const mapTicket = (raw: unknown): SupportTicket | null => {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const row = raw as JsonMap;
  const id = String(row.id || row.ticketId || '');
  if (!id) {
    return null;
  }
  return {
    id,
    title: String(row.title || 'Support ticket'),
    issueType: String(row.issueType || row.type || 'Other'),
    description: String(row.description || row.message || ''),
    priority: String(row.priority || 'MEDIUM'),
    status: String(row.status || 'OPEN').toUpperCase(),
    createdAt: String(row.createdAt || row.created_at || new Date().toISOString()),
  };
};

export const ticketService = {
  async create(payload: CreateTicketPayload): Promise<SupportTicket> {
    try {
      const form = new FormData();
      form.append('issueType', payload.issueType);
      form.append('title', payload.title);
      form.append('description', payload.description);
      form.append('priority', payload.priority);
      if (payload.attachmentUri) {
        form.append('attachment', {
          uri: payload.attachmentUri,
          type: payload.attachmentType || 'image/jpeg',
          name: payload.attachmentName || 'attachment.jpg',
        } as unknown as Blob);
      }

      const res = await apiClient.post<ApiResponse<JsonMap>>(
        '/api/v1/support/ticket',
        form,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
          timeout: 60000,
        },
      );
      const mapped = mapTicket(unwrap(res));
      if (!mapped) {
        throw new Error('Invalid ticket response');
      }
      return mapped;
    } catch (error) {
      throw new Error(getErrorMessage(error, 'Unable to submit support ticket'));
    }
  },

  async list(): Promise<SupportTicket[]> {
    try {
      const res = await apiClient.get<ApiResponse<JsonMap | JsonMap[]>>(
        '/api/v1/support/ticket',
      );
      const data = unwrap(res);
      const list = Array.isArray(data)
        ? data
        : Array.isArray((data as JsonMap).items)
          ? ((data as JsonMap).items as unknown[])
          : Array.isArray((data as JsonMap).tickets)
            ? ((data as JsonMap).tickets as unknown[])
            : [];
      return list
        .map(mapTicket)
        .filter((item): item is SupportTicket => Boolean(item));
    } catch (error) {
      throw new Error(getErrorMessage(error, 'Unable to load tickets'));
    }
  },
};
