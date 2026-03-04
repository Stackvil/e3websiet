const { z } = require('zod');

// Auth Schemas
const registerSchema = z.object({
    body: z.object({
        name: z.string().min(2, 'Name must be at least 2 characters'),
        email: z.string().email(),
        password: z.string().min(6, 'Password must be at least 6 characters'),
        role: z.enum(['admin', 'customer']).optional()
    })
});

const loginSchema = z.object({
    body: z.object({
        mobile: z.string().regex(/^\d{10}$/, 'Invalid mobile number'),
        password: z.string().min(1, 'Password is required')
    })
});

const signupInitSchema = z.object({
    body: z.object({
        mobile: z.string().regex(/^\d{10}$/, 'Invalid mobile number')
    })
});

const signupCompleteSchema = z.object({
    body: z.object({
        mobile: z.string().regex(/^\d{10}$/, 'Invalid mobile number'),
        otp: z.string().length(6, 'OTP must be 6 digits'),
        password: z.string().min(6, 'Password must be at least 6 characters'),
        name: z.string().min(2).optional()
    })
});

const sendOtpSchema = z.object({
    body: z.object({
        mobile: z.string().regex(/^\d{10}$/, 'Invalid mobile number'),
        location: z.enum(['E3', 'E4']).optional().default('E3')
    })
});

const verifyOtpSchema = z.object({
    body: z.object({
        mobile: z.string().regex(/^\d{10}$/, 'Invalid mobile number'),
        otp: z.string().length(6, 'OTP must be 6 digits')
        // location is automatically read from the OTP record saved during send-otp
    })
});




// E3/E4 Schemas
const addRideSchema = z.object({
    body: z.object({
        name: z.string().min(1),
        price: z.number().nonnegative(),
        ageGroup: z.string().optional(),
        category: z.literal('play').optional(),
        type: z.string().optional(),
        status: z.enum(['on', 'off']).optional(),
        image: z.string().optional(), // Allow Base64 or URL
        desc: z.string().optional(),
        stall: z.string().optional(),
        isCombo: z.boolean().optional(),
        rideCount: z.number().optional(),
        images: z.array(z.string()).optional()
    })
});

const addDineSchema = z.object({
    body: z.object({
        name: z.string().min(1),
        price: z.number().nonnegative(),
        category: z.literal('dine').optional(),
        cuisine: z.string().optional(),
        stall: z.string().optional(),
        image: z.string().optional(), // Allow Base64 or URL
        status: z.enum(['on', 'off']).optional(),
        open: z.boolean().optional(),
        menuImages: z.array(z.string()).optional(),
        contactNumber: z.string().optional()
    })
});

// Event Schemas
const getEventsSchema = z.object({
    query: z.object({
        location: z.enum(['E3', 'E4']).optional()
    })
});

const addEventSchema = z.object({
    body: z.object({
        name: z.string().min(1),
        start_time: z.string().optional(), // Could refine todatetime
        end_time: z.string().optional(),
        location: z.enum(['E3', 'E4']),
        price: z.number().nonnegative(),
        type: z.string().optional(),
        status: z.string().optional(),
        image: z.string().optional() // Allow Base64 or URL
    })
});

// Order Schemas
const checkoutSchema = z.object({
    body: z.object({
        location: z.enum(['E3', 'E4']),
        items: z.array(z.object({
            id: z.string(),
            name: z.string(),
            price: z.coerce.number().nonnegative(),
            quantity: z.coerce.number().int().positive(),
            details: z.object({
                date: z.string().optional(),
                startTime: z.string().optional(),
                endTime: z.string().optional(),
                guests: z.string().optional(),
                isCombo: z.boolean().optional(),
                rideCount: z.number().optional()
            }).optional()
        }))
    })
});

// Booking Schemas
const checkAvailabilitySchema = z.object({
    body: z.object({
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
        startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Time must be HH:MM'),
        endTime: z.string().regex(/^\d{2}:\d{2}$/, 'Time must be HH:MM'),
        roomName: z.string().min(1)
    })
});

// Payment Schemas
const initiatePaymentSchema = z.object({
    body: z.object({
        amount: z.number().min(1),
        firstname: z.string(),
        email: z.string().email(),
        phone: z.string(),
        productinfo: z.string(),
        items: z.array(z.any()).optional()
    })
});

// Sponsor Schemas
const addSponsorSchema = z.object({
    body: z.object({
        name: z.string().min(1),
        image: z.string().optional(), // Now optional since it can come as a file
        website: z.string().optional(),
        tier: z.string().optional()
    })
});

// Profile Schemas
const updateProfileSchema = z.object({
    body: z.object({
        name: z.string().min(2).optional(),
        email: z.string().email().or(z.literal('')).optional(),
        mobile: z.string().regex(/^\d{10}$/).or(z.literal('')).optional(),
        avatar_style: z.string().optional(),
        avatar_seed: z.string().optional()
    })
});

module.exports = {
    registerSchema,
    loginSchema,
    signupInitSchema,
    signupCompleteSchema,
    sendOtpSchema,
    verifyOtpSchema,

    addRideSchema,
    addDineSchema,
    getEventsSchema,
    addEventSchema,
    checkoutSchema,
    checkAvailabilitySchema,
    initiatePaymentSchema,
    addSponsorSchema,
    updateProfileSchema
};
