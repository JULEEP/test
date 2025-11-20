import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
    },
    title: {
      type: String,
    },
    message: {
      type: String,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    type: {
      type: String,
      enum: ['coupon', 'system', 'alert', 'infoRequestRejected'],
      default: 'coupon',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Notification', notificationSchema);
