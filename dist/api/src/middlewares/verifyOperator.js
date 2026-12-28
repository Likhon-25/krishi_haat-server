import User from '../modules/user/user.model.js';
export async function verifyOperator(req, res, next) {
    const email = res.locals.email;
    if (!email) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
    }
    const user = await User.findOne({ email });
    if (!user) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
    }
    if (user.role !== 'operator') {
        res.status(403).json({ message: 'Forbidden' });
        return;
    }
    if (user.isVerified !== true) {
        res.status(403).json({ message: 'Operator not verified' });
        return;
    }
    next();
}
