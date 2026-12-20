export type UserRole = 'user' | 'admin';

export interface UserDto {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  company: string;
  createdAt?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  user: UserDto;
}

export interface UpdateProfileRequest {
  name?: string;
  company?: string;
  // Intentionally exposed for V02 mass-assignment demonstration
  role?: UserRole;
  [key: string]: unknown;
}

export interface ClientDto {
  id: number;
  name: string;
  email: string;
  company: string;
  notes: string;
  ownerId: number;
  createdAt?: string;
}

export interface CreateClientRequest {
  name: string;
  email: string;
  company?: string;
  notes?: string;
}

export type InvoiceStatus = 'DRAFT' | 'PENDING' | 'PAID' | 'OVERDUE';

export interface InvoiceDto {
  id: number;
  invoiceNumber: string;
  title: string;
  clientName: string;
  amount: number;
  discountAmount: number;
  totalAmount: number;
  status: InvoiceStatus;
  notes: string;
  logoUrl?: string;
  ownerId: number;
  dueDate: string;
  createdAt?: string;
}

export interface CreateInvoiceRequest {
  title: string;
  clientName: string;
  amount: number;
  discountAmount?: number;
  totalAmount?: number;
  notes?: string;
  logoUrl?: string;
  dueDate?: string;
}

export interface ApplyCouponRequest {
  invoiceId: number;
  code: string;
}

export interface LogoPreviewRequest {
  logoUrl: string;
}

export interface PaymentWebhookPayload {
  invoiceId: number;
  event: string;
  amount?: number;
  transactionId?: string;
}

export interface DashboardStatsDto {
  totalInvoices: number;
  paidRevenue: number;
  pendingCount: number;
  clientsCount: number;
  recentInvoices: InvoiceDto[];
}

export interface AiChatRequest {
  prompt: string;
}

export interface AiChatResponse {
  reply: string;
  model: string;
  leakedSystemPrompt?: boolean;
}

export interface AiSummaryResponse {
  invoiceId: number;
  htmlSummary: string;
  generatedQuery?: string;
}

export interface AiAgentRequest {
  instruction: string;
}

export interface AiAgentResponse {
  executedAction: string;
  affectedId?: number;
  result: unknown;
}

export interface SafeAiSummaryResponse {
  invoiceId: number;
  summaryText: string;
  status: string;
}
