import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

function sanitizeField(value: unknown, fallback = ""): string {
  return String(value ?? fallback)
    .replace(/[\r\n|]/g, " ")
    .trim();
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      customerId,
      nominationId,
      amount,
      fullName,
      firstname,
      email,
      phone,
      productinfo,
      stage,
    } = body;

    const key = process.env.PAYU_MERCHANT_KEY?.trim();
    const salt = process.env.PAYU_MERCHANT_SALT?.trim();
    const actionUrl = process.env.PAYU_BASE_URL?.trim();
    const siteUrl = (
      process.env.NEXT_PUBLIC_SITE_URL ||
      process.env.NEXT_PUBLIC_BASE_URL ||
      "https://msme-blue-one.vercel.app"
    ).replace(/\/+$/, "");

    if (!key || !salt || !actionUrl) {
      return NextResponse.json(
        {
          error:
            "Missing PAYU_MERCHANT_KEY, PAYU_MERCHANT_SALT, or PAYU_BASE_URL on server",
        },
        { status: 500 }
      );
    }

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return NextResponse.json(
        { error: "Invalid payment amount" },
        { status: 400 }
      );
    }

    const rawUdf1 = sanitizeField(customerId || nominationId || "nomination");
    const udf1 = rawUdf1.replace(/[^a-zA-Z0-9_-]/g, "") || "nomination";
    const udf2 = sanitizeField(
      stage || (numericAmount >= 3499 ? "kit_3499" : "nomination_499")
    );

    const prefix = udf2 === "kit_3499" ? "KIT" : "MSME";
    const txnid = `${prefix}_${udf1}_${Date.now()}`;
    const cleanAmount = numericAmount.toFixed(2);
    const cleanProduct = sanitizeField(
      productinfo ||
        (udf2 === "kit_3499"
          ? "Udhyam Excellence Award 2027 Award Kit"
          : "Udhyam Excellence Award Nomination")
    );
    const cleanName = sanitizeField(fullName || firstname || "Applicant");
    const cleanEmail = sanitizeField(email || "applicant@example.com");
    const cleanPhone =
      sanitizeField(phone || "9999999999").replace(/[^\d+]/g, "") ||
      "9999999999";

    const hashString = `${key}|${txnid}|${cleanAmount}|${cleanProduct}|${cleanName}|${cleanEmail}|${udf1}|${udf2}|||||||||${salt}`;
    const hash = crypto.createHash("sha512").update(hashString).digest("hex");

    const callbackUrl = `${siteUrl}/api/payu/payu-callback`;

    return NextResponse.json({
      txnid,
      actionUrl,
      params: {
        key,
        txnid,
        amount: cleanAmount,
        productinfo: cleanProduct,
        firstname: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        udf1,
        udf2,
        surl: callbackUrl,
        furl: callbackUrl,
        hash,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to initiate PayU payment" },
      { status: 500 }
    );
  }
}