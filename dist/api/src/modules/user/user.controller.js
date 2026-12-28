import { findUserByEmail, updateUserProfile, getUserStats } from './user.service.js';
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
