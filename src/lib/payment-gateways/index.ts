import { InitiatePaymentParams, PaymentInitResult, PaymentProviderType } from "./types";
import { mtnMoMo } from "./momo";
import { orangeMoney } from "./orange-money";

export * from "./types";
export * from "./momo";
export * from "./orange-money";

/**
 * Routeur de paiement centralisé pour Fabiano Telecom
 */
export async function processPayment(
  provider: PaymentProviderType,
  params: InitiatePaymentParams
): Promise<PaymentInitResult> {
  switch (provider) {
    case "MOMO":
      return mtnMoMo.initiatePayment(params);

    case "ORANGE_MONEY":
      return orangeMoney.initiatePayment(params);

    case "CASH":
      return {
        success: true,
        provider: "CASH",
        transactionReference: `CASH-${params.orderNumber}`,
        status: "PENDING",
        instructions:
          "Règlement en espèces prévu à la livraison à Yaoundé ou directement en boutique Avenue Kennedy.",
        isManualVerificationRequired: true,
      };

    case "BANK_TRANSFER":
      return {
        success: true,
        provider: "BANK_TRANSFER",
        transactionReference: `VIR-${params.orderNumber}`,
        status: "PENDING",
        instructions:
          "Virement bancaire vers le compte Fabiano Telecom (RIB disponible sur demande via WhatsApp au +237 6 95 35 66 40).",
        isManualVerificationRequired: true,
      };

    default:
      return {
        success: false,
        provider,
        transactionReference: "",
        status: "FAILED",
        instructions: "Mode de paiement non reconnu.",
        isManualVerificationRequired: false,
        error: "Méthode de paiement non supportée.",
      };
  }
}
