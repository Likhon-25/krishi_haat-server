import Batch from '../batch/batch.model.js';
import Payment from '../payment/payment.model.js';
import User from '../user/user.model.js';
export function verifyUserById(id, isVerified) {
    return User.findByIdAndUpdate(id, { isVerified }, { new: true });
}
export async function getAdminStats() {
    const [userAgg, batchAgg, paymentAgg, revenueByCategoryAgg] = await Promise.all([
        User.aggregate([
            {
                $group: {
                    _id: null,
                    totalUsers: { $sum: 1 },
                    totalOperators: {
                        $sum: { $cond: [{ $eq: ['$role', 'operator'] }, 1, 0] },
                    },
                    pendingOperators: {
                        $sum: {
                            $cond: [
                                {
                                    $and: [
                                        { $eq: ['$role', 'operator'] },
                                        { $ne: ['$isVerified', true] },
                                    ],
                                },
                                1,
                                0,
                            ],
                        },
                    },
                },
            },
        ]),
        Batch.aggregate([
            {
                $group: {
                    _id: null,
                    totalBatches: { $sum: 1 },
                    openBatches: {
                        $sum: { $cond: [{ $eq: ['$status', 'open'] }, 1, 0] },
                    },
                },
            },
        ]),
        Payment.aggregate([
            { $match: { status: 'VALID' } },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: '$amount' },
                },
            },
        ]),
        Payment.aggregate([
            { $match: { status: 'VALID' } },
            {
                $lookup: {
                    from: 'batches',
                    localField: 'batchId',
                    foreignField: '_id',
                    as: 'batch',
                },
            },
            { $unwind: { path: '$batch', preserveNullAndEmptyArrays: true } },
            {
                $group: {
                    _id: { $ifNull: ['$batch.category', 'Other'] },
                    revenue: { $sum: '$amount' },
                    count: { $sum: 1 },
                },
            },
            { $sort: { revenue: -1 } },
        ]),
    ]);
    return {
        totalUsers: userAgg[0]?.totalUsers ?? 0,
        totalOperators: userAgg[0]?.totalOperators ?? 0,
        pendingOperators: userAgg[0]?.pendingOperators ?? 0,
        totalBatches: batchAgg[0]?.totalBatches ?? 0,
        openBatches: batchAgg[0]?.openBatches ?? 0,
        totalRevenue: paymentAgg[0]?.totalRevenue ?? 0,
        revenueByCategory: revenueByCategoryAgg.map((row) => ({
            category: String(row._id),
            revenue: Number(row.revenue ?? 0),
            count: Number(row.count ?? 0),
        })),
    };
}
export function listAllUsers(role) {
    const filter = {};
    if (role && ['user', 'operator', 'admin'].includes(role)) {
        filter.role = role;
    }
    return User.find(filter).sort({ createdAt: -1 });
}
export function listAllBatches(status) {
    const filter = {};
    if (status && ['open', 'dispatched', 'delivered', 'cancelled'].includes(status)) {
        filter.status = status;
    }
    return Batch.find(filter).sort({ createdAt: -1 });
}
export async function listAllPayments(status) {
    const filter = {};
    if (status && ['VALID', 'FAILED', 'CANCELLED'].includes(status)) {
        filter.status = status;
    }
    const [payments, revenueAgg] = await Promise.all([
        Payment.find(filter).sort({ createdAt: -1 }),
        Payment.aggregate([
            { $match: { status: 'VALID' } },
            {
                $group: {
                    _id: null,
                    totalValidRevenue: { $sum: '$amount' },
                },
            },
        ]),
    ]);
    return {
        payments,
        totalValidRevenue: revenueAgg[0]?.totalValidRevenue ?? 0,
    };
}
