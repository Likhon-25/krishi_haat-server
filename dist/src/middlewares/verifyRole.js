import User from '../modules/user/user.model.js';
export function verifyRole(...allowedRoles) {
    return async (req, res, next) => {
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
        if (!allowedRoles.includes(user.role)) {
            res.status(403).json({ message: 'Forbidden' });
            return;
        }
        next();
    };
}
