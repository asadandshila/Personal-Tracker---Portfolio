import crypto from 'node:crypto';
import { AppError } from '../errors/AppError.js';

export function parseCloudinaryUrl(rawUrl) {
  const value = String(rawUrl || '').trim();
  if (!value) {
    throw new AppError('CLOUDINARY_URL is not configured on the server.', 500);
  }

  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new AppError('Invalid CLOUDINARY_URL format.', 500);
  }

  if (parsed.protocol !== 'cloudinary:' || !parsed.hostname || !parsed.username || !parsed.password) {
    throw new AppError('Invalid CLOUDINARY_URL credentials.', 500);
  }

  return {
    cloudName: parsed.hostname,
    apiKey: decodeURIComponent(parsed.username),
    apiSecret: decodeURIComponent(parsed.password),
  };
}

export function buildCloudinarySignature(params, apiSecret) {
  const payload = Object.keys(params)
    .filter((key) => params[key] !== undefined && params[key] !== null && params[key] !== '')
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&');

  return crypto
    .createHash('sha1')
    .update(`${payload}${apiSecret}`)
    .digest('hex');
}

export async function uploadImageToCloudinary({
  cloudinaryUrl,
  imageDataUri,
  folder = 'personal-tracker/profile',
  publicId = 'owner-avatar',
  fetchImpl = fetch,
}) {
  const { cloudName, apiKey, apiSecret } = parseCloudinaryUrl(cloudinaryUrl);

  if (
    typeof imageDataUri !== 'string' ||
    (!imageDataUri.startsWith('data:image/') && !imageDataUri.startsWith('https://'))
  ) {
    throw new AppError('image must be a valid base64 data:image/* string.', 400);
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const signedParams = {
    folder,
    invalidate: 'true',
    overwrite: 'true',
    public_id: publicId,
    timestamp,
  };
  const signature = buildCloudinarySignature(signedParams, apiSecret);

  const form = new FormData();
  form.append('file', imageDataUri);
  form.append('api_key', apiKey);
  form.append('timestamp', String(timestamp));
  form.append('signature', signature);
  form.append('folder', folder);
  form.append('public_id', publicId);
  form.append('overwrite', 'true');
  form.append('invalidate', 'true');

  const response = await fetchImpl(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
    {
      method: 'POST',
      body: form,
    },
  );

  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.secure_url) {
    throw new AppError(
      payload?.error?.message || `Cloudinary upload failed (${response.status}).`,
      502,
    );
  }

  return payload.secure_url;
}
