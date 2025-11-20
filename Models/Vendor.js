import mongoose from 'mongoose';

const vendorSchema = new mongoose.Schema({
  name: String,
  email: String,
  phone: {
    type: String,
    unique: true
  },
  businessName: {
    type: String,
  },
  businessLogo: {
    type: String // If storing file path or image URL
  },
  location: {
    type: { type: String, default: 'Point' },  // This should be "Point" for geospatial data
    coordinates: {
      type: [Number],  // [longitude, latitude]
      index: '2dsphere',  // Enables geospatial queries
    },
  },
  city: String,
  zipcode: String,
  dateOfBirth: String,
  otp: String,
  otpExpiry: Date,

  // Add feedback array here directly
  MyFeedback: [
    {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', },
      stars: { type: Number, },
      tellUsAboutExperience: { type: String, },
      createdAt: { type: Date, default: Date.now }
    }
  ],
   documents: [
    {
      type: {
        type: String,
      },
      url: {
        type: String,
      },
      uploadedAt: {
        type: Date,
        default: Date.now,
      },
    }
  ],

}, { timestamps: true });

const Vendor = mongoose.model('Vendor', vendorSchema);

export default Vendor;
