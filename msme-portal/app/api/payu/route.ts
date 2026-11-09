import { NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const { fullName, email, phone } = await req.json();

    // PayU Official Sandbox Test Credentials
    const key = "gtKFFx";
    const salt = "4R38Ivwiv57FwVpsgOvTXBdLE4tHUXFW";
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

    const txnid = `TXN_${Date.now()}`;
    const amount = "499.00";
    const productinfo = "MSME Nomination Fee";
    
    // First name aur contact details ka exact matching
    const firstname = (fullName || "Applicant").trim().split(" ")[0];
    const userEmail = (email || "").trim();
    const userPhone = (phone || "").trim();

    // PayU Mandatory Hash Sequence:
    // sha512(key|txnid|amount|productinfo|firstname|email|udf1|udf2|udf3|udf4|udf5||||||SALT)
    const hashString = `${key}|${txnid}|${amount}|${productinfo}|${firstname}|${userEmail}|||||||||||${salt}`;
    const hash = crypto.createHash("sha512").update(hashString).digest("hex");

    return NextResponse.json({
      key,
      txnid,
      amount,
      productinfo,
      firstname,
      email: userEmail,
      phone: userPhone,
      surl: `${baseUrl}/api/payu-callback`,
      furl: `${baseUrl}/api/payu-callback`,
      hash,
      action: "https://test.payu.in/_payment",
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Hash generate karne mein samasya aayi." },
      { status: 500 }
    );
  }
}