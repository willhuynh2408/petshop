import QRCode from "qrcode";

const field = (id: string, value: string) => id + String(value.length).padStart(2, "0") + value;

/** CRC-16/CCITT-FALSE, as the EMV QR standard requires. */
export function crc16(s: string) {
  let crc = 0xffff;
  for (const ch of s) {
    crc ^= ch.charCodeAt(0) << 8;
    for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

/** The text inside a VietQR code. Every Vietnamese banking app reads it. */
export function vietqr(o: { bin: string; account: string; amount: number; content: string }) {
  const body =
    field("00", "01") +
    field("01", "12") +
    field("38", field("00", "A000000727") + field("01", field("00", o.bin) + field("01", o.account)) + field("02", "QRIBFTTA")) +
    field("53", "704") +
    field("54", String(o.amount)) +
    field("58", "VN") +
    field("62", field("08", o.content)) +
    "6304";
  return body + crc16(body);
}

/** Drawn here, so order amounts are not sent to an outside image service. */
export const qrSvg = (text: string) => QRCode.toString(text, { type: "svg", margin: 2, errorCorrectionLevel: "M" });
