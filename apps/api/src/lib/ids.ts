import crypto from 'node:crypto';

export function uid(prefix = 'id'): string {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

export function generateInvoiceNo(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomInt(1000, 9999);
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `INV-ATM-${year}-${suffix}${rand}`;
}

export function generateCertificateNo(): string {
  const year = new Date().getFullYear();
  const seq = crypto.randomInt(100, 999);
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `ATM-SYH-${year}-${seq}${rand}`;
}
