const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema(
  {
    registrationId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      index: true,
      trim: true,
    },
    // Selected Individual Segment
    selectedSegment: {
      type: String,
      enum: ['Treasure Hunt', 'Half Marathon (21.1K)', '10k Run'],
      default: '10k Run',
    },
    // 1. Personal & Contact
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
      required: true,
    },
    age: {
      type: Number,
      required: true,
      min: 10,
      max: 100,
    },
    mobileNumber: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    emergencyContact: {
      type: String,
      required: true,
      trim: true,
    },
    // 2. JU Student Status (Conditional)
    isJUStudent: {
      type: String,
      enum: ['Yes', 'No'],
      required: true,
      default: 'No',
    },
    department: {
      type: String,
      trim: true,
      default: '',
    },
    batch: {
      type: String,
      trim: true,
      default: '',
    },
    // 3. Race & Kit Details
    runningCategory: {
      type: String,
      enum: ['21.1K', '10k Run', '10.5k', 'N/A'],
      default: '10k Run',
    },
    tShirtSize: {
      type: String,
      enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'],
      required: true,
      default: 'L',
    },
    previousExperience: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    // Partner Club Reference & Discount Coupon
    partnerClub: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    couponCode: {
      type: String,
      trim: true,
      maxlength: 40,
      default: '',
    },
    // 4. Payment Details
    paymentMethod: {
      type: String,
      enum: ['বিকাশ', 'নগদ', 'ব্যাংক', 'bKash', 'Nagad', 'Bank'],
      required: true,
    },
    transactionId: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      unique: true,
      index: true,
    },
    senderNumber: {
      type: String,
      required: true,
      trim: true,
    },
    // 5. Agreements & Mandatory Terms
    agreedToRules: {
      type: Boolean,
      required: true,
      default: true,
    },
    awareOfFitness: {
      type: Boolean,
      required: true,
      default: true,
    },
    allowMediaUse: {
      type: Boolean,
      required: true,
      default: true,
    },
    // Pricing & System Status
    pricingTier: {
      type: String,
      enum: ['early_bird', 'regular'],
      default: 'regular',
    },
    amountBDT: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentStatus: {
      type: String,
      enum: ['pending_verification', 'confirmed'],
      default: 'pending_verification',
      index: true,
    },
    confirmationEmailSent: {
      type: Boolean,
      default: false,
    },
    confirmationEmailSentAt: {
      type: Date,
    },
    googleSheetSynced: {
      type: Boolean,
      default: false,
    },
    googleSheetSyncedAt: {
      type: Date,
    },
    avatarClass: {
      type: String,
      enum: ['Pathfinder Fox', 'Skywatcher Bird'],
      default: 'Pathfinder Fox',
    },
    qrCodeDataUrl: {
      type: String,
    },
    failoverBackup: {
      type: Boolean,
      default: false,
    },
    ipAddress: {
      type: String,
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// High-speed compound indexes for 1,000+ concurrent user lookups
registrationSchema.index({ registrationId: 1, email: 1 });
registrationSchema.index({ transactionId: 1, paymentMethod: 1 });
registrationSchema.index({ paymentStatus: 1, createdAt: -1 });

// Compatibility virtuals for frontend components
registrationSchema.virtual('leadParticipant').get(function () {
  return {
    name: this.fullName,
    email: this.email,
    phone: this.mobileNumber,
    university: this.isJUStudent === 'Yes' ? 'Jahangirnagar University' : 'General',
    department: this.department || 'N/A',
    studentId: this.batch || 'N/A',
    emergencyContact: this.emergencyContact,
    tShirtSize: this.tShirtSize,
  };
});

registrationSchema.virtual('payment').get(function () {
  return {
    method: this.paymentMethod,
    transactionId: this.transactionId,
    senderNumber: this.senderNumber,
    amountPaidBDT: this.amountBDT,
    status: this.paymentStatus === 'confirmed' ? 'verified' : 'pending',
  };
});

registrationSchema.set('toJSON', { virtuals: true });
registrationSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Registration', registrationSchema);
