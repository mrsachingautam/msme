import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_BASE_URL ||
    "https://msme-blue-one.vercel.app"
  ).replace(/\/+$/, "");

  const salt = process.env.PAYU_MERCHANT_SALT?.trim();
  if (!salt) {
    return NextResponse.json(
      { error: "PAYU_MERCHANT_SALT missing on server" },
      { status: 500 }
    );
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
    udf2 = "",
    hash = "",
    additionalCharges = "",
  } = data;

  const baseReverse = `${salt}|${status}|||||||||${udf2}|${udf1}|${email}|${firstname}|${productinfo}|${amount}|${txnid}|${key}`;
  const reverseString = additionalCharges
    ? `${additionalCharges}|${baseReverse}`
    : baseReverse;

  const calculatedHash = crypto
    .createHash("sha512")
    .update(reverseString)
    .digest("hex");

  const isValid =
    hash.length > 0 &&
    calculatedHash.toLowerCase() === hash.trim().toLowerCase();

  const target = isValid && status === "success" ? "success" : "failed";

  return NextResponse.redirect(
    `${siteUrl}/?payment=${target}&txnid=${encodeURIComponent(
      txnid
    )}&id=${encodeURIComponent(udf1)}&stage=${encodeURIComponent(udf2)}`,
    303
  );
}