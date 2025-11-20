import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema({
  vendorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vendor',
  },
  name: { type: String },
  category: { type: String },
  discountPercentage: { type: Number },
  requiredCoins: { type: Number },
  couponCode: { type: String, unique: true },
  validityDate: { type: Date },

  // 🔽 Status field
  status: {
    type: String,
    enum: ['pending', 'active', 'expired', 'disabled', 'available', 'used', 'approved'],
    default: 'pending',
  },

  // 🔽 Coupon code type (% / flat / etc.)
  couponCodeType: {
    type: String,
    enum: ['%', 'flat'],
    default: '%', // Default to percentage-based discount
  },
   couponImage: {
    type: String,  // This will store the URL of the uploaded image
  },
    maxUsage: {              // ✅ NEW FIELD
    type: Number,
    default: 1000
  },
  usedCount: {             // ✅ NEW FIELD
    type: Number,
    default: 0
  },

  // 🔽 Limit for same user
  limitForSameUser: {
    type: Number,
    default: 1,
  },
}, { timestamps: true });

const Coupon = mongoose.model('Coupon', couponSchema);
export default Coupon;
