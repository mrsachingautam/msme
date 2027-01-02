import { FieldValue } from "firebase-admin/firestore";
import type { RazorpayStage } from "@/lib/razorpay";
import { getAdminFirestore } from "@/lib/firebase-admin";

type CapturedRazorpayPayment = {
  nominationId: string;
  stage: RazorpayStage;
  orderId: string;
  paymentId: string;
};

export async function recordCapturedRazorpayPayment(
  paymentDetails: CapturedRazorpayPayment
): Promise<"recorded" | "already_recorded" | null> {
  const db = getAdminFirestore();
  if (!db) return null;

  const { nominationId, stage, orderId, paymentId } = paymentDetails;
  const paymentRef = db.collection("razorpayPayments").doc(paymentId);
  const nominationRef = db.collection("nominations").doc(nominationId);

  return db.runTransaction(async (transaction) => {
    const [paymentSnapshot, nominationSnapshot] = await Promise.all([
      transaction.get(paymentRef),
      transaction.get(nominationRef),
    ]);

    if (paymentSnapshot.exists) {
      const existingPayment = paymentSnapshot.data();
      if (
        existingPayment?.nominationId !== nominationId ||
        existingPayment?.stage !== stage ||
        existingPayment?.orderId !== orderId
      ) {
        throw new Error("Razorpay payment was already recorded for another order.");
      }
      return "already_recorded";
    }

    if (!nominationSnapshot.exists) {
      throw new Error("The nomination does not exist.");
    }

    const nowIso = new Date().toISOString();
    const customerDetails = {
      paymentGateway: "razorpay",
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
    };

    transaction.set(
      nominationRef,
      stage === "kit_3499"
        ? {
            id: nominationId,
            ...customerDetails,
            status: "kit_paid",
            paidAmount: 3998,
            kitPaid: true,
            kitAmount: 3499,
            kitTxnId: paymentId,
            kitPaidAt: nowIso,
            activityLog: FieldValue.arrayUnion({
              step: "Step 4",
              title: "₹3,499 Award Kit Paid",
              detail: `Razorpay Payment ID: ${paymentId}`,
              timestamp: nowIso,
              amount: 3499,
              txnid: paymentId,
            }),
          }
        : {
            id: nominationId,
            ...customerDetails,
            status: "499_paid",
            paidAmount: 499,
            txnid: paymentId,
            paidAt: nowIso,
            activityLog: FieldValue.arrayUnion({
              step: "Step 2",
              title: "₹499 Nomination Fee Paid",
              detail: `Razorpay Payment ID: ${paymentId}`,
              timestamp: nowIso,
              amount: 499,
              txnid: paymentId,
            }),
          },
      { merge: true }
    );
    transaction.create(paymentRef, {
      nominationId,
      stage,
      orderId,
      paymentId,
      recordedAt: nowIso,
    });

    return "recorded";
  });
}
