import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://msme-blue-one.vercel.app";
  const salt = process.env.PAYU_MERCHANT_SALT;

  if (!salt) {
    return NextResponse.redirect(`${siteUrl}/?payment=error`, 303);
  }

  const formData = await req.formData();
  const data: Record<string, string> = {};
  formData.forEach((value, key) => {
    data[key] = String(value);
  });

  const {
    key = "",
    txnid = "",
    amount = "",
    productinfo = "",
    firstname = "",
    email = "",
    status = "",
    udf1 = "",
    hash = "",
    additionalCharges = "",
  } = data;

  // PayU Reverse Hash: SALT|status||||||||||udf1|email|firstname|productinfo|amount|txnid|key
  const baseReverse = `${salt}|${status}||||||||||${udf1}|${email}|${firstname}|${productinfo}|${amount}|${txnid}|${key}`;
  const reverseString = additionalCharges ? `${additionalCharges}|${baseReverse}` : baseReverse;
  const calculatedHash = crypto.createHash("sha512").update(reverseString).digest("hex");

  const isHashValid =
    hash.length > 0 && calculatedHash.toLowerCase() === hash.toLowerCase();

  if (isHashValid && status === "success") {
    return NextResponse.redirect(
      `${siteUrl}/?payment=success&txnid=${encodeURIComponent(txnid)}&id=${encodeURIComponent(udf1)}`,
      303
    );
  }

  return NextResponse.redirect(
    `${siteUrl}/?payment=failed&txnid=${encodeURIComponent(txnid)}&id=${encodeURIComponent(udf1)}`,
    303
  );
}