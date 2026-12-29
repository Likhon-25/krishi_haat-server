import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Request } from 'express';

const MAX_INLINE_IMAGE_BYTES = 4 * 1024 * 1024;

type ImgbbResponse = {
  success?: boolean;
  data?: {
    url?: string;
    display_url?: string;
  };
  error?: {
    message?: string;
  };
};

async function uploadToImgbb(
  buffer: Buffer,
  apiKey: string,
): Promise<string> {
  const form = new FormData();
  form.append('image', buffer.toString('base64'));

  const response = await fetch(
    `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      body: form,
    },
  );

  const payload = (await response.json().catch(() => null)) as
    | ImgbbResponse
    | null;

  const url = payload?.data?.url ?? payload?.data?.display_url;

  if (!response.ok || !payload?.success || !url) {
    throw new Error(
      payload?.error?.message || 'ImgBB image upload failed',
    );
  }

  return url;
}

export async function storeUploadedImage(options: {
  buffer: Buffer;
  contentType: string;
  extension: string;
  localDir: string;
  publicPrefix: string;
  req: Request;
}): Promise<string> {
  const { buffer, contentType, extension, localDir, publicPrefix, req } =
    options;

  const imgbbKey = process.env.IMGBB_API_KEY?.trim();
  if (imgbbKey) {
    return uploadToImgbb(buffer, imgbbKey);
  }

  if (process.env.VERCEL) {
    if (buffer.length > MAX_INLINE_IMAGE_BYTES) {
      throw new Error(
        'Image is too large for serverless storage. Use an image under 4 MB or set IMGBB_API_KEY.',
      );
    }
    return `data:${contentType};base64,${buffer.toString('base64')}`;
  }

  await mkdir(localDir, { recursive: true });
  const filename = `${randomUUID()}${extension}`;
  await writeFile(path.join(localDir, filename), buffer);

  return `${req.protocol}://${req.get('host')}${publicPrefix}/${filename}`;
}
