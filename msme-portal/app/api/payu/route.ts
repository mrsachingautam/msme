import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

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

    const key = process.env.PAYU_MERCHANT_KEY;
    const salt = process.env.PAYU_MERCHANT_SALT;
    const actionUrl =
      process.env.PAYU_BASE_URL || "https://test.payu.in/_payment";
    const siteUrl = (
      process.env.NEXT_PUBLIC_SITE_URL || "https://msme-blue-one.vercel.app"
    ).replace(/\/+$/, "");

    if (!key || !salt) {
      return NextResponse.json(
        { error: "PAYU_MERCHANT_KEY or PAYU_MERCHANT_SALT missing on server" },
        { status: 500 }
      );
    }

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return NextResponse.json({ error: "Invalid payment amount" }, { status: 400 });
    }

    const udf1 = String(customerId || nominationId || "nomination").trim();
    const udf2 = String(
      stage || (numericAmount >= 3499 ? "kit_3499" : "nomination_499")
    ).trim();

    const txnid = `${udf2 === "kit_3499" ? "KIT" : "MSME"}_${udf1}_${Date.now()}`;
    const cleanAmount = numericAmount.toFixed(2);
    const cleanProduct = String(
      productinfo ||
        (udf2 === "kit_3499"
          ? "Udhyam Excellence Award 2027 Award Kit"
          : "Udhyam Excellence Award Nomination")
    ).trim();
    const cleanName = String(fullName || firstname || "Applicant").trim();
    const cleanEmail = String(email || "applicant@example.com").trim();
    const cleanPhone = String(phone || "9999999999").trim();

    // PayU SHA-512 formula: key|txnid|amount|productinfo|firstname|email|udf1|udf2|udf3|udf4|udf5||||||SALT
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