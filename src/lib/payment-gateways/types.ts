export type PaymentProviderType = "MOMO" | "ORANGE_MONEY" | "CASH" | "BANK_TRANSFER";

export type PaymentStatusType = "PENDING" | "PAID" | "FAILED" | "REFUNDED" | "CANCELLED";

export interface InitiatePaymentParams {
  orderNumber: string;
  orderId: string;
  amount: number;
  customerPhone: string;
  customerName: string;
  description?: string;
}

export interface PaymentInitResult {
  success: boolean;
  provider: PaymentProviderType;
  transactionReference: string;
  status: PaymentStatusType;
  paymentUrl?: string; // Pour redirection éventuelle (Orange Money Web Payment)
  ussdCode?: string;   // Code USSD à composer par le client (*126# ou *150#)
  instructions: string;
  isManualVerificationRequired: boolean;
  metadata?: Record<string, any>;
  error?: string;
}

export interface PaymentStatusResult {
  status: PaymentStatusType;
  providerTransactionId?: string;
  amount?: number;
  paidAt?: Date;
  rawResponse?: any;
}
