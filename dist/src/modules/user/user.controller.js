import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { storeUploadedImage } from '../../config/uploadImage.js';
import { findUserByEmail, updateUserProfile, getUserStats } from './user.service.js';
const profileUploadsDir = path.resolve(fileURLToPath(new URL('../../../uploads/profiles', import.meta.url)));
const imageExtensions = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/gif': '.gif',
};
export async function uploadProfileImageHandler(req, res) {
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
        const imageUrl = await storeUploadedImage({
            buffer: req.body,
            contentType,
            extension,
            localDir: profileUploadsDir,
            publicPrefix: '/uploads/profiles',
            req,
        });
        res.status(201).json({ image: imageUrl });
    }
    catch (error) {
        console.error('Upload profile image failed:', error);
        res.status(500).json({
            message: error instanceof Error ? error.message : 'Failed to upload image',
        });
    }
}
export async function getMyProfile(req, res) {
    const email = res.locals.email;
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
export async function getUserStatsHandler(req, res) {
    const buyerEmail = res.locals.email;
    const stats = await getUserStats(buyerEmail);
    res.status(200).json(stats);
}
export async function updateMyProfile(req, res) {
    const email = res.locals.email;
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
