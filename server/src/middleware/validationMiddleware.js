const { z } = require('zod');

const validate = (schema) => (req, res, next) => {
  try {
    schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    next();
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
        })),
      });
    }
    next(error);
  }
};

const phoneRegex = /^[+\d][\d\s\-()]{8,19}$/;

const registrationSchema = z.object({
  body: z.object({
    selectedSegment: z.enum(['Treasure Hunt', 'Half Marathon (21.1K)', '10k Run']).optional(),
    fullName: z.string().trim().min(2, 'Full Name is required').max(100, 'Full Name is too long'),
    gender: z.enum(['Male', 'Female', 'Other'], {
      required_error: 'Gender is required',
    }),
    age: z.union([z.number(), z.string()]).transform((val) => Number(val)).refine((n) => Number.isFinite(n) && n >= 10 && n <= 100, {
      message: 'Age must be between 10 and 100',
    }),
    mobileNumber: z
      .string()
      .trim()
      .min(10, 'Valid mobile number is required (e.g., 017XXXXXXXX)')
      .max(20, 'Mobile number is too long')
      .regex(phoneRegex, 'Valid mobile number format is required (e.g., 017XXXXXXXX)'),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email('Valid email address is required')
      .max(150, 'Email address is too long'),
    emergencyContact: z
      .string()
      .trim()
      .min(10, 'Emergency contact number is required')
      .max(20, 'Emergency contact number is too long')
      .regex(phoneRegex, 'Valid emergency contact format is required'),
    isJUStudent: z.enum(['Yes', 'No']),
    department: z.string().trim().max(100, 'Department name is too long').optional(),
    batch: z.string().trim().max(30, 'Batch value is too long').optional(),
    runningCategory: z.enum(['21.1K', '10k Run', '10.5k', 'N/A']).optional(),
    tShirtSize: z.enum(['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'], {
      required_error: 'T-Shirt Size is required',
    }),
    previousExperience: z.string().trim().max(300, 'Previous experience text is too long').optional(),
    partnerClub: z.string().trim().max(120, 'Partner Club / Reference is too long').optional(),
    couponCode: z
      .string()
      .trim()
      .max(40, 'Coupon code is too long')
      .optional()
      .refine((val) => !val || val.toLowerCase() === 'disjuas', {
        message: 'Invalid coupon code. Please check your Partner Club coupon or leave it blank.',
      }),
    paymentMethod: z.enum(['বিকাশ', 'নগদ', 'ব্যাংক', 'bKash', 'Nagad', 'Bank']),
    transactionId: z
      .string()
      .trim()
      .min(3, 'Valid transaction ID required')
      .max(64, 'Transaction ID is too long'),
    senderNumber: z
      .string()
      .trim()
      .min(10, 'Valid sender number required')
      .max(20, 'Sender number is too long')
      .regex(phoneRegex, 'Valid sender mobile number format is required'),
    agreedToRules: z.boolean().refine((val) => val === true, {
      message: 'Event rules agreement is mandatory',
    }),
    awareOfFitness: z.boolean().refine((val) => val === true, {
      message: 'Fitness awareness agreement is mandatory',
    }),
    allowMediaUse: z.boolean().refine((val) => val === true, {
      message: 'Media use agreement is mandatory',
    }),
    avatarClass: z.string().trim().max(50).optional(),
  }),
});

module.exports = {
  validate,
  registrationSchema,
};
