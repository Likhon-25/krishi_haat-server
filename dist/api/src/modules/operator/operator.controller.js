import { getOperatorStats } from './operator.service.js';
export async function getOperatorStatsHandler(req, res) {
    const operatorEmail = res.locals.email;
    const stats = await getOperatorStats(operatorEmail);
    res.status(200).json(stats);
}
