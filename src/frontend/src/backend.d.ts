import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface TriggerRule {
    createdAt: bigint;
    templateName: string;
    isEnabled: boolean;
    shopifyEvent: ShopifyEvent;
}
export interface AnalyticsSummary {
    failedCount: bigint;
    deliveryRate: number;
    totalMessages: bigint;
    readRate: number;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface WhatsAppSettings {
    userId: string;
    password: string;
    serverUrl: string;
    wabaNumber: string;
}
export interface ShopifyConfig {
    webhookSecret: string;
    storeUrl: string;
}
export interface MessageLog {
    status: MessageStatus;
    recipientPhone: string;
    errorMessage?: string;
    templateName: string;
    sentAt: bigint;
    orderId: string;
    recipientName: string;
    shopifyEvent?: ShopifyEvent;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface Settings {
    whatsapp: WhatsAppSettings;
    shopify: ShopifyConfig;
}
export interface MessageTemplate {
    body: string;
    name: string;
    createdAt: bigint;
    usageCount: bigint;
    isActive: boolean;
    category: MessageCategory;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface UserProfile {
    name: string;
}
export enum MessageCategory {
    orderConfirmed = "orderConfirmed",
    abandonedCart = "abandonedCart",
    orderShipped = "orderShipped",
    orderDelivered = "orderDelivered"
}
export enum MessageStatus {
    read = "read",
    sent = "sent",
    delivered = "delivered",
    failed = "failed"
}
export enum ShopifyEvent {
    checkoutAbandoned = "checkoutAbandoned",
    orderCancelled = "orderCancelled",
    orderFulfilled = "orderFulfilled",
    orderCreated = "orderCreated",
    orderPaid = "orderPaid"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteTemplate(templateName: string): Promise<void>;
    deleteTriggerRule(templateName: string): Promise<void>;
    getAllTemplates(): Promise<Array<MessageTemplate>>;
    getAllTriggerRules(): Promise<Array<TriggerRule>>;
    getAnalytics(): Promise<AnalyticsSummary>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getMessageLog(): Promise<Array<MessageLog>>;
    getSettings(): Promise<Settings | null>;
    getTemplate(name: string): Promise<MessageTemplate | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    handleShopifyWebhook(payload: string): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    logMessage(logEntry: MessageLog): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    sendWhatsAppMessageDynamic(dynamicPayload: string, url: string): Promise<string>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateSettings(newSettings: Settings): Promise<void>;
    upsertTemplate(template: MessageTemplate): Promise<void>;
    upsertTriggerRule(rule: TriggerRule): Promise<void>;
}
