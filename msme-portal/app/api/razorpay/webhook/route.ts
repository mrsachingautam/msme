import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  getRazorpayClient,
  isNominationId,
  isRazorpayStage,
  RAZORPAY_STAGE_AMOUNTS,
} from "@/lib/razorpay";
import { recordCapturedRazorpayPayment } from "@/lib/razorpay-payment-record";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function readWebhookBody(
  request: NextRequest,
  maxBytes: number
): Promise<Buffer | null> {
  const reader = request.body?.getReader();
  if (!reader) return Buffer.alloc(0);

  const chunks: Buffer[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        return null;
      }
      chunks.push(Buffer.from(value));
    }
  } finally {
    reader.releaseLock();
  }

  return Buffer.concat(chunks, totalBytes);
}

export async function POST(request: NextRequest) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    return NextResponse.json(
      { error: "Razorpay webhook secret is not configured" },
      { status: 503 }
    );
  }

  const signature = request.headers.get("x-razorpay-signature") || "";
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > 1_000_000) {
    return NextResponse.json({ error: "Webhook body is too large" }, { status: 413 });
  }
  const rawBodyBytes = await readWebhookBody(request, 1_000_000);
  if (!rawBodyBytes) {
    return NextResponse.json({ error: "Webhook body is too large" }, { status: 413 });
  }
  if (!/^[a-f0-9]{64}$/i.test(signature)) {
    return NextResponse.json(
      { error: "Invalid Razorpay webhook request" },
      { status: 400 }
    );
  }

  const expectedSignature = createHmac("sha256", webhookSecret)
    .update(rawBodyBytes)
    .digest();
  const receivedSignature = Buffer.from(signature, "hex");
  if (
    receivedSignature.length !== expectedSignature.length ||
    !timingSafeEqual(receivedSignature, expectedSignature)
  ) {
    return NextResponse.json(
      { error: "Razorpay webhook signature verification failed" },
      { status: 400 }
    );
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBodyBytes.toString("utf8"));
  } catch {
    return NextResponse.json({ error: "Invalid webhook body" }, { status: 400 });
  }

  if (!isRecord(payload) || payload.event !== "payment.captured") {
    return NextResponse.json({ received: true });
  }

  const paymentEntity = isRecord(payload.payload) &&
      isRecord(payload.payload.payment) &&
      isRecord(payload.payload.payment.entity)
    ? payload.payload.payment.entity
    : null;
  const paymentId = paymentEntity?.id;
  const orderId = paymentEntity?.order_id;

  if (
    typeof paymentId !== "string" ||
    !/^pay_[A-Za-z0-9]+$/.test(paymentId) ||
    typeof orderId !== "string" ||
    !/^order_[A-Za-z0-9]+$/.test(orderId)
  ) {
    return NextResponse.json(
      { error: "Invalid Razorpay payment event" },
      { status: 400 }
    );
  }

  const razorpay = getRazorpayClient();
  if (!razorpay) {
    return NextResponse.json(
      { error: "Razorpay credentials are not configured on the server" },
      { status: 503 }
    );
  }

  try {
    const [order, payment] = await Promise.all([
      razorpay.client.orders.fetch(orderId),
      razorpay.client.payments.fetch(paymentId),
    ]);
    const nominationId = String(order.notes?.nominationId ?? "");
    const stage = order.notes?.stage;

    if (
      !isNominationId(nominationId) ||
      !isRazorpayStage(stage) ||
      order.amount !== RAZORPAY_STAGE_AMOUNTS[stage] ||
      order.currency !== "INR" ||
      payment.order_id !== orderId ||
      payment.amount !== order.amount ||
      payment.currency !== "INR" ||
      payment.status !== "captured" ||
      !payment.captured
    ) {
      return NextResponse.json(
        { error: "Razorpay payment does not match the order" },
        { status: 400 }
      );
    }

    const recorded = await recordCapturedRazorpayPayment({
      nominationId,
      stage,
      orderId,
      paymentId,
    });
    if (!recorded) {
      return NextResponse.json(
        { error: "Firebase Admin credentials are not configured" },
        { status: 503 }
      );
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error(
      "Razorpay webhook processing failed",
      error instanceof Error ? error.message : "Unknown error"
    );
    return NextResponse.json(
      { error: "Unable to process Razorpay webhook" },
      { status: 502 }
    );
  }
}
