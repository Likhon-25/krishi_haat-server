import User from './user.model.js';
import Order from '../order/order.model.js';
export function findUserByEmail(email) {
    return User.findOne({ email });
}
export function updateUserProfile(email, data) {
    const { name, phone, district, address, farmName, image } = data;
    return User.findOneAndUpdate({ email }, { name, phone, district, address, farmName, image }, { new: true });
}
export async function getUserStats(buyerEmail) {
    const orderResults = await Order.aggregate([
        { $match: { buyerEmail } },
        {
            $group: {
                _id: null,
                totalOrders: { $sum: 1 },
                totalPurchases: {
                    $sum: {
                        $cond: [{ $eq: ['$paymentStatus', 'paid'] }, 1, 0],
                    },
                },
                activeOrders: {
                    $sum: {
                        $cond: [
                            { $in: ['$status', ['confirmed', 'dispatched']] },
                            1,
                            0,
                        ],
                    },
                },
                totalKgPurchased: {
                    $sum: {
                        $cond: [{ $eq: ['$paymentStatus', 'paid'] }, '$quantityKg', 0],
                    },
                },
                totalSpent: {
                    $sum: {
                        $cond: [{ $eq: ['$paymentStatus', 'paid'] }, '$totalAmount', 0],
                    },
                },
            },
        },
    ]);
    const stats = orderResults[0];
    return {
        totalOrders: stats?.totalOrders ?? 0,
        totalPurchases: stats?.totalPurchases ?? 0,
        activeOrders: stats?.activeOrders ?? 0,
        totalKgPurchased: stats?.totalKgPurchased ?? 0,
        totalSpent: stats?.totalSpent ?? 0,
    };
}
