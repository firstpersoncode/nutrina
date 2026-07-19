export type OtpPurpose = "courier_signin" | "refund_request";

export function otpMessage(code: string): string {
  return `Your Nutrina verification code is ${code}. It expires in 5 minutes. Do not share it with anyone.`;
}

export function whatsappLink(phone: string, code: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(otpMessage(code))}`;
}
