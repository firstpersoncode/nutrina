import { randomInt } from "node:crypto";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const LEN = 10;

export function genCode(prefix: string): string {
  let body = "";
  for (let i = 0; i < LEN; i++) body += ALPHABET[randomInt(ALPHABET.length)];
  return `${prefix}_${body}`;
}

export const orderCode = () => genCode("O");
export const invoiceCode = () => genCode("IV");
export const refundCode = () => genCode("RF");
export const blogCode = () => genCode("BL");
