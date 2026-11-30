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

const registrationSchema = z.object({
  body: z.object({
    selectedSegment: z.enum(['Treasure Hunt', 'Half Marathon (21.1K)', '10k Run']).optional(),
    fullName: z.string().min(2, 'Full Name is required'),
    gender: z.enum(['Male', 'Female', 'Other'], {
      required_error: 'Gender is required',
    }),
    age: z.union([z.number(), z.string()]).transform((val) => Number(val)).refine((n) => n >= 10 && n <= 100, {
      message: 'Age must be between 10 and 100',
    }),
    mobileNumber: z.string().min(11, 'Valid mobile number is required (e.g., 017XXXXXXXX)'),
    email: z.string().email('Valid email address is required'),
    emergencyContact: z.string().min(11, 'Emergency contact number is required'),
    isJUStudent: z.enum(['Yes', 'No']),
    department: z.string().optional(),
    batch: z.string().optional(),
    runningCategory: z.enum(['21.1K', '10k Run', '10.5k', 'N/A']).optional(),
    tShirtSize: z.enum(['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'], {
      required_error: 'T-Shirt Size is required',
    }),
    previousExperience: z.string().optional(),
    paymentMethod: z.enum(['বিকাশ', 'নগদ', 'ব্যাংক', 'bKash', 'Nagad', 'Bank']),
    transactionId: z.string().min(3, 'Valid transaction ID required'),
    senderNumber: z.string().min(11, 'Valid sender number required'),
    agreedToRules: z.boolean().refine((val) => val === true, {
      message: 'Event rules agreement is mandatory',
    }),
    awareOfFitness: z.boolean().refine((val) => val === true, {
      message: 'Fitness awareness agreement is mandatory',
    }),
    allowMediaUse: z.boolean().refine((val) => val === true, {
      message: 'Media use agreement is mandatory',
    }),
    avatarClass: z.string().optional(),
    amountBDT: z.union([z.number(), z.string()]).transform((val) => Number(val)).optional(),
  }),
});

module.exports = {
  validate,
  registrationSchema,
};
