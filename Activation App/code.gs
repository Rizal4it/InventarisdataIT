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

  // 2. Validasi jumlah hari tambahan
  const validDays = Number(days) || 30;
  if (!Number.isInteger(validDays) || validDays < 1 || validDays > 3650) {
    throw new Error('Jumlah hari tidak valid.');
  }

  // 3. Buat Activation Key yang mengikat Client ID + Nonce + Jumlah Hari.
  // Aplikasi klien menambahkan hari ini di atas masa aktif yang sedang berjalan.
  const actPayload = clientId + '|' + nonce + '|' + validDays;
  const actSig = Utilities.base64EncodeWebSafe(
    Utilities.computeHmacSha256Signature(actPayload, secret)
  );

  return {
    clientId: clientId,
    activationKey: validDays + '|' + actSig,
    addText: '+' + validDays + ' hari',
    days: validDays
  };
}