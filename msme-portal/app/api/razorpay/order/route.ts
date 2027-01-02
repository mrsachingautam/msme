import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  getRazorpayClient,
  isNominationId,
  isRazorpayStage,
  RAZORPAY_STAGE_AMOUNTS,
} from "@/lib/razorpay";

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
  const { nominationId, stage } = payload;

  if (!isNominationId(nominationId) || !isRazorpayStage(stage)) {
    return NextResponse.json(
      { error: "Invalid nomination or payment stage" },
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
    const order = await razorpay.client.orders.create({
      amount: RAZORPAY_STAGE_AMOUNTS[stage],
      currency: "INR",
      receipt: `${stage.slice(0, 3)}_${Date.now()}_${randomBytes(4).toString("hex")}`,
      notes: { nominationId, stage },
    });

    return NextResponse.json({
      keyId: razorpay.keyId,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
    });
  } catch (error) {
    console.error(
      "Razorpay order creation failed",
      error instanceof Error ? error.message : "Unknown error"
    );
    return NextResponse.json(
      { error: "Unable to create a Razorpay payment order" },
      { status: 502 }
    );
  }
}
