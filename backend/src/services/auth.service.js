const bcrypt = require('bcrypt');
const userRepository = require('../repositories/user.repository');
const { generateAccessToken, generateRefreshToken } = require('../utils/jwt');
const AppError = require('../utils/AppError');

class AuthService {
    async register(userData) {
        // 1. Check if user already exists
        const existingUser = await userRepository.findByEmail(userData.email);
        if (existingUser) {
            throw new AppError('Email is already registered', 400);
        }

        // 2. Hash password
        const hashedPassword = await bcrypt.hash(userData.password, 12);

        // 3. Create user via repository
        const newUser = await userRepository.create({
            ...userData,
            password: hashedPassword
        });

        // 4. Generate tokens
        const accessToken = generateAccessToken(newUser._id);
        const refreshToken = generateRefreshToken(newUser._id);

        // 5. Save refresh token to DB
        await userRepository.updateRefreshToken(newUser._id, refreshToken);

        // Remove password from output
        newUser.password = undefined;

        return { user: newUser, accessToken, refreshToken };
    }

    async login(email, password) {
        // 1. Check if user exists & select password
        const user = await userRepository.findByEmail(email);
        if (!user) {
            throw new AppError('Incorrect email or password', 401);
        }

        // 2. Check if password is correct
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            throw new AppError('Incorrect email or password', 401);
        }

        // 3. Generate tokens
        const accessToken = generateAccessToken(user._id);
        const refreshToken = generateRefreshToken(user._id);

        // 4. Save refresh token to DB
        await userRepository.updateRefreshToken(user._id, refreshToken);

        // Remove password from output
        user.password = undefined;

        return { user, accessToken, refreshToken };
    }

    async refresh(token) {
        if (!token) throw new AppError('No refresh token provided', 401);

        // Verify token
        let decoded;
        try {
            decoded = require('../utils/jwt').verifyRefreshToken(token);
        } catch (error) {
            throw new AppError('Invalid or expired refresh token', 401);
        }

        // Check if user still exists and token matches
        const user = await userRepository.findById(decoded.id);
        if (!user || user.refreshToken !== token) {
            throw new AppError('Invalid refresh token', 401);
        }

        // Generate new tokens
        const accessToken = generateAccessToken(user._id);
        const refreshToken = generateRefreshToken(user._id);

        // Update DB
        await userRepository.updateRefreshToken(user._id, refreshToken);

        return { accessToken, refreshToken };
    }
}

module.exports = new AuthService();
