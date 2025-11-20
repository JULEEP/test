import mongoose from 'mongoose';

const { Schema } = mongoose;

const userSchema = new Schema({
  name: {
    type: String,
  },
  email: {
    type: String,
    lowercase: true,
  },
  phone: {
    type: String,
    unique: true,
  },
  city: {
    type: String,
  },
  zipcode: {
    type: String,
  },
  dateOfBirth: {
    type: String, // or use `Date` if you want actual Date object
  },
  otp: {
  type: String,
},
 coins: {
    type: Number,
    default: 0, // Default coin balance is 0
  },
   coupons: {
    type: Number,
    default: 0,
  },
  couponHistory: [
  {
    type: { type: String },  // e.g. 'added' or 'used'
    code: { type: String },
    message: { type: String },
    date: { type: Date, default: Date.now }
  }
],
  steps: [
  {
    date: Date,
    day: String,
    stepsCount: Number,
    distance: Number,
    kcal: Number,
    timeSpent: String
  }
],
 profileImage: {  // Add the profileImage field here
    type: String,
    default: '',  // You can set a default value or leave it empty
  },
   location: { // Location field with geospatial data
    type: {
      type: String, // 'Point' is the type of geometry
      enum: ['Point'], // Only allows 'Point' type
    },
    coordinates: { // Coordinates array: [longitude, latitude]
      type: [Number], // Array of numbers for [longitude, latitude]
    },
  },
   coinHistory: [
    {
      type: {
        type: String,
        enum: ['received', 'sent', 'added'],
        required: true,
      },
      amount: Number,
      message: String,
      fromUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      toUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      timestamp: {
        type: Date,
        default: Date.now,
      },
    },
  ],
     claimedCoupons: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Coupon', // Assuming Coupon is a separate collection in your DB
  }],
    MyChatMembers: [
    {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // The user added as a chat member
      status: { type: String, enum: ['Pending', 'Accepted'], default: 'Pending' }, // Pending or Accepted status
    }
  ], // Track chat members and their statuses
  notifications: [
  {
    message: { type: String, },
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },  // Vendor or Admin
    receiverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Customer/User
    vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
    vendorName: { type: String },
    vendorLogo: { type: String },
    type: { type: String, enum: ['survey', 'chat', 'order', 'general', 'infoRequest', 'infoRequestAccepted', 'infoRequestRejected'], default: 'general' },
    read: { type: Boolean, default: false },
    status: { type: String, enum: ['pending', 'accepted', 'rejected', 'unread'], default: 'pending' }, // ✅ Add this
    createdAt: { type: Date, default: Date.now },
  }
],
    onlineStatus: { type: Boolean, default: false }, // Track if the user is online
 MyCoupons: [{
  couponId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Coupon',
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive', 'Used', 'Redeemed', 'Expired'],
    default: 'Inactive',
  },
  claimedAt: {
    type: Date,
    default: Date.now,
  },
  redeemedWith: {               // added: tracks how user redeemed coupon
    type: String,
    enum: ['coins', 'coupons'],
  },
  downloadedCount: {            // optional: tracks times user downloaded coupon
    type: Number,
    default: 0,
  }
}],

  couponCode: {  // Add couponCode field
    type: String,
    unique: true, // Ensure the couponCode is unique
  },
otpExpiry: {
  type: Date,
},

  transferCoins: [
    {
      sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      amount: { type: Number },
      date: { type: Date, default: Date.now },
    },
  ],
  transferCoinsHistory: [
    {
      sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      amount: { type: Number },
      date: { type: Date, default: Date.now },
      transactionType: { type: String, enum: ['sent', 'received'] },
    },
  ],
   totalTransferCoins: { type: Number, default: 0 },
 // 👇 Favorite coupons stored here
  favoriteCoupons: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Coupon'
  }],

     // Spinning wheel tracking
    spinCountToday: {
      type: Number,
      default: 0,
    },
    lastSpinDate: {
      type: Date,
    },
    dailySpinUsed: {
      type: Boolean,
      default: false, // true if user already used today's spin
    },
  
}, {
  timestamps: true, // adds createdAt and updatedAt
});

const User = mongoose.model('User', userSchema);

export default User;
