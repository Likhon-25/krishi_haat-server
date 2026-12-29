import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Request, Response } from 'express';
import { findUserByEmail, updateUserProfile, getUserStats } from './user.service.ts';

const profileUploadsDir = path.resolve(
  fileURLToPath(new URL('../../../../uploads/profiles', import.meta.url)),
);

const imageExtensions: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

export async function uploadProfileImageHandler(req: Request, res: Response) {
  const contentType = (req.headers['content-type'] ?? '')
    .split(';')[0]
    .trim()
    .toLowerCase();
  const extension = imageExtensions[contentType];

  if (!extension) {
    res.status(400).json({
      message: 'Unsupported image type. Use JPEG, PNG, WebP or GIF.',
    });
    return;
  }

  if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
    res.status(400).json({ message: 'Image file is required' });
    return;
  }

  try {
    await mkdir(profileUploadsDir, { recursive: true });
    const filename = `${randomUUID()}${extension}`;
    await writeFile(path.join(profileUploadsDir, filename), req.body);

    const imageUrl = `${req.protocol}://${req.get('host')}/uploads/profiles/${filename}`;
    res.status(201).json({ image: imageUrl });
  } catch (error) {
    console.error('Upload profile image failed:', error);
    res.status(500).json({ message: 'Failed to upload image' });
  }
}

export async function getMyProfile(req: Request, res: Response) {
  const email = res.locals.email as string | undefined;

  if (!email) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const user = await findUserByEmail(email);

  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }

  res.status(200).json(user);
}

export async function getUserStatsHandler(req: Request, res: Response) {
  const buyerEmail = res.locals.email as string;
  const stats = await getUserStats(buyerEmail);
  res.status(200).json(stats);
}

export async function updateMyProfile(req: Request, res: Response) {
  const email = res.locals.email as string | undefined;

  if (!email) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const user = await updateUserProfile(email, req.body);

  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }

  res.status(200).json(user);
}