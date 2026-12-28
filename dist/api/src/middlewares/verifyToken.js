import 'dotenv/config';
import { createRemoteJWKSet, jwtVerify } from 'jose';
const JWKS = createRemoteJWKSet(new URL(process.env.BETTER_AUTH_URL + '/api/auth/jwks'));
export async function verifyToken(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
    }
    const token = authHeader.slice('Bearer '.length);
    try {
        const { payload } = await jwtVerify(token, JWKS, {
            issuer: process.env.BETTER_AUTH_URL,
            audience: process.env.BETTER_AUTH_URL,
        });
        res.locals.email = payload.email;
        next();
    }
    catch {
        res.status(401).json({ message: 'Invalid token' });
    }
}
