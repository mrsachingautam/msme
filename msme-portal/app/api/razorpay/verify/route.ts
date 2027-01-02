import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  getRazorpayClient,
  isNominationId,
  isRazorpayStage,
  RAZORPAY_STAGE_AMOUNTS,
} from "@/lib/razorpay";
import { recordCapturedRazorpayPayment } from "@/lib/razorpay-payment-record";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  const {
    nominationId,
    stage,
    razorpay_order_id: orderId,
    razorpay_payment_id: paymentId,
    razorpay_signature: signature,
  } = payload;

  if (
    !isNominationId(nominationId) ||
    !isRazorpayStage(stage) ||
    typeof orderId !== "string" ||
    !/^order_[A-Za-z0-9]+$/.test(orderId) ||
    typeof paymentId !== "string" ||
    !/^pay_[A-Za-z0-9]+$/.test(paymentId) ||
    typeof signature !== "string" ||
    !/^[a-f0-9]{64}$/i.test(signature)
  ) {
    return NextResponse.json(
      { error: "Invalid Razorpay payment details" },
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

  const expectedSignature = createHmac("sha256", razorpay.keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest();
  const receivedSignature = Buffer.from(signature, "hex");

  if (
    receivedSignature.length !== expectedSignature.length ||
    !timingSafeEqual(receivedSignature, expectedSignature)
  ) {
    return NextResponse.json(
      { error: "Razorpay payment signature verification failed" },
      { status: 400 }
    );
  }

  const expectedAmount = RAZORPAY_STAGE_AMOUNTS[stage];

  try {
    const order = await razorpay.client.orders.fetch(orderId);
    if (
      order.amount !== expectedAmount ||
      order.currency !== "INR" ||
      String(order.notes?.nominationId ?? "") !== nominationId ||
      String(order.notes?.stage ?? "") !== stage
    ) {
      return NextResponse.json(
        { error: "Razorpay order does not match this payment" },
        { status: 400 }
      );
    }

    let payment = await razorpay.client.payments.fetch(paymentId);
    if (
      payment.order_id !== orderId ||
      payment.amount !== expectedAmount ||
      payment.currency !== "INR"
    ) {
      return NextResponse.json(
        { error: "Razorpay payment does not match this order" },
        { status: 400 }
      );
    }

    if (payment.status === "authorized") {
      payment = await razorpay.client.payments.capture(
        paymentId,
        expectedAmount,
        "INR"
      );
    }

    if (payment.status !== "captured" || !payment.captured) {
      return NextResponse.json(
        { error: "Razorpay has not captured this payment yet" },
        { status: 409 }
      );
    }

    const recorded = await recordCapturedRazorpayPayment({
      nominationId,
      stage,
      orderId,
      paymentId,
    });

    return NextResponse.json({
      verified: true,
      persisted: recorded !== null,
      orderId,
      paymentId,
      amount: expectedAmount,
      stage,
    });
  } catch (error) {
    console.error(
      "Razorpay payment verification failed",
      error instanceof Error ? error.message : "Unknown error"
    );
    return NextResponse.json(
      { error: "Unable to verify the Razorpay payment" },
      { status: 502 }
    );
  }
}
