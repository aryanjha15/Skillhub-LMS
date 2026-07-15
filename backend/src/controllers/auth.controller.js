const authService = require('../services/auth.service');

// Helper to set cookies
const setTokenCookies = (res, accessToken, refreshToken) => {
    // We send accessToken in response body typically, but refresh token MUST be HttpOnly cookie
    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production', // true in prod (requires HTTPS)
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });
};

class AuthController {
    async register(req, res, next) {
        try {
            // Note: req.body is already validated by Zod at this point
            const { user, accessToken, refreshToken } = await authService.register(req.body);

            setTokenCookies(res, accessToken, refreshToken);

            res.status(201).json({
                success: true,
                data: {
                    user,
                    accessToken // Sending access token in payload for React Query to store in memory
                }
            });
        } catch (error) {
            next(error); // Passes to global error handler
        }
    }

    async login(req, res, next) {
        try {
            const { email, password } = req.body;
            const { user, accessToken, refreshToken } = await authService.login(email, password);

            setTokenCookies(res, accessToken, refreshToken);

            res.status(200).json({
                success: true,
                data: {
                    user,
                    accessToken
                }
            });
        } catch (error) {
            next(error);
        }
    }

    async logout(req, res, next) {
        try {
            res.cookie('refreshToken', 'loggedout', {
                httpOnly: true,
                expires: new Date(Date.now() + 10 * 1000) // Expires in 10 secs
            });

            res.status(200).json({
                success: true,
                message: 'Logged out successfully'
            });
        } catch (error) {
            next(error);
        }
    }

    async refresh(req, res, next) {
        try {
            const token = req.cookies.refreshToken;
            const { accessToken, refreshToken } = await authService.refresh(token);

            setTokenCookies(res, accessToken, refreshToken);

            res.status(200).json({
                success: true,
                data: { accessToken }
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new AuthController();
