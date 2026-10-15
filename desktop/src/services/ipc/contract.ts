/**
 * contract.ts — IPC sözleşmeleri (AGENTS.md §6.3)
 */
import { ipc, IpcError } from './dispatcher';

export interface UserDto {
  id: string;
  role: string;
  name: string;
  tenantId: string;
  activeModules?: string[] | null;
}

export async function loginWithCredentials(input: { identifier: string; secret: string }): Promise<UserDto> {
  return ipc<UserDto>('auth_login_credentials', { identifier: input.identifier, secret: input.secret });
}

export async function loginWithPin(input: { pin: string; tenantId?: string }): Promise<UserDto> {
  return ipc<UserDto>('auth_login', { pin: input.pin, tenant_id: input.tenantId, tenantId: input.tenantId });
}

export interface ProductDto {
  id: string;
  name: string;
  price: number;
  categoryId?: string | null;
  description?: string | null;
  isActive?: boolean;
}

export async function getProducts(input: { tenantId: string }): Promise<ProductDto[]> {
  return ipc<ProductDto[]>('pos_get_products', { tenantId: input.tenantId });
}

export async function getCategories(input: { tenantId: string }): Promise<{ id: string; name: string; sortOrder?: number }[]> {
  return ipc('pos_get_categories', { tenantId: input.tenantId });
}

export interface CartItemDto {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  modifiers?: unknown;
  note?: string | null;
}

export interface FloorPlanData {
  id: string;
  name: string;
  status: string;
  openedAt?: string | null;
  waiterId?: string | null;
  currentTotal: number;
}

export async function getFloorPlan(input: { tenantId: string }): Promise<FloorPlanData[]> {
  return ipc<FloorPlanData[]>('get_floor_plan', { tenantId: input.tenantId });
}

export interface PaymentPayloadDto {
  transactionId: string;
  orderId?: string | null;
  timestamp: string;
  method: string;
  amountTendered: number;
  totalAmount: number;
  changeAmount?: number | null;
  items: CartItemDto[];
  customerRef?: string | null;
  actorId?: string | null;
  debtDirectoryId?: string | null;
}

export interface PaymentResultDto {
  success: boolean;
  transactionId: string;
  fiscalReceiptNo?: string | null;
  timestamp: string;
  message: string;
}

export async function processPayment(input: { payload: PaymentPayloadDto; actorRole: string }): Promise<PaymentResultDto> {
  return ipc<PaymentResultDto>('process_payment', { payload: input.payload, actor_role: input.actorRole });
}

export async function processSplitPayment(input: { payload: PaymentPayloadDto; actorRole: string }): Promise<PaymentResultDto> {
  return ipc<PaymentResultDto>('process_split_payment', { payload: input.payload, actor_role: input.actorRole });
}

export { IpcError };