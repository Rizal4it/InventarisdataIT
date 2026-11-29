/**
 * Portal Generator Activation Key
 * Sistem ini dibuat oleh Haffian - IT Training
 */

const SECRET_KEY_PROP = 'MASTER_SECRET';
const TZ = 'Asia/Jakarta';

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Generator Activation Key · IT Inventory')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function generateKeyFromRequest(requestToken, days) {
  const secret = PropertiesService.getScriptProperties().getProperty(SECRET_KEY_PROP);
  if (!secret) throw new Error('MASTER_SECRET belum diatur di Project Settings > Script Properties.');

  const parts = String(requestToken || '').trim().split('|');
  if (parts.length !== 3) throw new Error('Format Request Token tidak valid (harus 3 bagian dipisah tanda |).');

  const clientId = parts[0];
  const nonce = parts[1];
  const reqSig = parts[2];

  // 1. Validasi keaslian Request Token menggunakan MASTER_SECRET
  const expectedReqSig = Utilities.base64EncodeWebSafe(
    Utilities.computeHmacSha256Signature(clientId + '|' + nonce, secret)
  ).slice(0, 16);

  if (reqSig !== expectedReqSig) {
    throw new Error('Request Token palsu atau MASTER_SECRET tidak cocok!');
  }

  // 2. Hitung timestamp kedaluwarsa baru
  const validDays = Number(days) || 30;
  const expiry = Date.now() + (validDays * 24 * 60 * 60 * 1000);

  // 3. Buat Activation Key yang mengikat Client ID + Nonce + Expiry
  const actPayload = clientId + '|' + nonce + '|' + expiry;
  const actSig = Utilities.base64EncodeWebSafe(
    Utilities.computeHmacSha256Signature(actPayload, secret)
  );

  const expStr = Utilities.formatDate(new Date(expiry), TZ, 'dd MMM yyyy HH:mm');
  return {
    clientId: clientId,
    activationKey: expiry + '|' + actSig,
    expiresAt: expStr,
    days: validDays
  };
}