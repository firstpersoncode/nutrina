import { randomInt } from "node:crypto";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const LEN = 10;

export function genCode(prefix: string): string {
  let body = "";
  for (let i = 0; i < LEN; i++) body += ALPHABET[randomInt(ALPHABET.length)];
  return `${prefix}_${body}`;
}

export const productCode = () => genCode("PD");
export const deliveryCode = () => genCode("DL");
export const fulfillmentCode = () => genCode("FF");
export const receiptCode = () => genCode("RC");
export const blogCode = () => genCode("BL");
export const pageCode = () => genCode("PG");
export const featureCode = () => genCode("FT");

