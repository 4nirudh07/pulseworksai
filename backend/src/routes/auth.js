
import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { z } from "zod";
import User from "../models/User.js";

const router = Router();

// Registration validation
const registerSchema = z.object({
    name: z.string().trim().min(1, "Name is required."),
    email: z
        .string()
        .trim()
        .min(1, "Email is required.")
        .email("Enter a valid email address."),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters long.")
        .refine(
            (password) => password.trim().length > 0,
            "Password cannot contain only spaces."
        ),
});

// Login validation
const loginSchema = z.object({
    email: z
        .string()
        .trim()
        .min(1, "Email is required.")
        .email("Enter a valid email address."),
    password: z
        .string()
        .min(1, "Password is required.")
        .refine(
            (password) => password.trim().length > 0,
            "Password cannot contain only spaces."
        ),
});

// Public user details
const publicUser = (user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
});

// Validate request body
const validateInput = (schema, body, res) => {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        res.status(400).json({
            message: "Request body must be a JSON object.",
        });
        return null;
    }

    const result = schema.safeParse(body);

    if (!result.success) {
        res.status(400).json({
            message:
                result.error.issues[0]?.message ??
                "Invalid request data.",
        });
        return null;
    }

    return result.data;
};

// REGISTER
router.post("/register", async (req, res) => {
    try {
        const input = validateInput(registerSchema, req.body, res);

        if (!input) return;

        const { name, email, password } = input;
        const normalizedEmail = email.toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail,
        });

        if (existingUser) {
            return res.status(409).json({
                message: "An account with this email already exists.",
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            passwordHash,
        });

        return res.status(201).json({
            message: "Account created successfully.",
            user: publicUser(user),
        });

    } catch (error) {
        console.error("Registration failed:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: "An account with this email already exists.",
            });
        }

        return res.status(500).json({
            message: "Unable to create the account.",
        });
    }
});

// LOGIN
router.post("/login", async (req, res) => {
    try {
        const input = validateInput(loginSchema, req.body, res);

        if (!input) return;

        const { email, password } = input;

        const jwtSecret = process.env.JWT_SECRET;

        if (!jwtSecret || jwtSecret.length < 32) {
            console.error("JWT_SECRET is not configured correctly.");

            return res.status(503).json({
                message: "Login is unavailable because JWT authentication is not configured.",
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase(),
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password.",
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.passwordHash
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password.",
            });
        }

        const token = jwt.sign(
            { role: user.role },
            jwtSecret,
            {
                subject: user.id,
                expiresIn: "1d",
            }
        );

        return res.status(200).json({
            message: "Login successful.",
            token,
            user: publicUser(user),
        });

    } catch (error) {
        console.error("Login failed:", error);

        return res.status(500).json({
            message: "Unable to log in. Please try again.",
        });
    }
});

export default router;
