import { NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const { fullName, email, phone } = await req.json();

    const key = process.env.PAYU_MERCHANT_KEY || "gtKFFx";
    const salt = process.env.PAYU_MERCHANT_SALT || "eCwWELxi";
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

    const txnid = `TXN_${Date.now()}`;
    const amount = "499.00";
    const productinfo = "MSME Nomination Fee";
    const firstname = (fullName || "Applicant").trim().split(" ")[0];

    // PayU SHA-512 Hash Formula
    const hashString = `${key}|${txnid}|${amount}|${productinfo}|${firstname}|${email}|||||||||||${salt}`;
    const hash = crypto.createHash("sha512").update(hashString).digest("hex");

    return NextResponse.json({
      key,
      txnid,
      amount,
      productinfo,
      firstname,
      email,
      phone,
      surl: `${baseUrl}/api/payu-callback`,
      furl: `${baseUrl}/api/payu-callback`,
      hash,
      // Official PayU Sandbox Test URL
      action: "https://test.payu.in/_payment",
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Hash generate karne mein samasya aayi." },
      { status: 500 }
    );
  }
}