import { randomInt } from "node:crypto";

// Code generation for DB scripts (seed/backfill). Runtime modules own their own.
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const LEN = 10;

function genCode(prefix: string): string {
  let body = "";
  for (let i = 0; i < LEN; i++) body += ALPHABET[randomInt(ALPHABET.length)];
  return `${prefix}_${body}`;
}

export const productCode = () => genCode("PD");
export const orderCode = () => genCode("O");
export const invoiceCode = () => genCode("IV");
export const refundCode = () => genCode("RF");
export const deliveryCode = () => genCode("DL");
export const fulfillmentCode = () => genCode("FF");
export const receiptCode = () => genCode("RC");
export const blogCode = () => genCode("BL");
export const pageCode = () => genCode("PG");
