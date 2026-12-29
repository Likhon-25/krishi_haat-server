import Batch from '../batch/batch.model.ts';
import Order from '../order/order.model.ts';
import User from '../user/user.model.ts';

export type PublicStats = {
  verifiedFarmerGroups: number;
  openBatches: number;
  deliveredOrders: number;
  totalOrderedKg: number;
};

export async function getPublicStats(): Promise<PublicStats> {
  const [verifiedFarmerGroups, openBatches, deliveredOrders, orderedKgAgg] =
    await Promise.all([
      User.countDocuments({ role: 'operator', isVerified: true }),
      Batch.countDocuments({ status: 'open' }),
      Order.countDocuments({ status: 'delivered' }),
      // Only paid, non-cancelled orders count towards the ordered weight.
      Order.aggregate([
        {
          $match: {
            paymentStatus: 'paid',
            status: { $in: ['confirmed', 'dispatched', 'delivered'] },
          },
        },
        {
          $group: {
            _id: null,
            totalKg: { $sum: '$quantityKg' },
          },
        },
      ]),
    ]);

  return {
    verifiedFarmerGroups,
    openBatches,
    deliveredOrders,
    totalOrderedKg: Number(orderedKgAgg[0]?.totalKg ?? 0),
  };
}
