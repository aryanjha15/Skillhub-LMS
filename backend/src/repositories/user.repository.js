const User = require('../models/User');

class UserRepository {
    async create(userData) {
        return await User.create(userData);
    }

    async findByEmail(email) {
        // We include password here because we need it for verification during login
        return await User.findOne({ email }).select('+password');
    }

    async findById(id) {
        return await User.findById(id);
    }

    async updateRefreshToken(id, token) {
        return await User.findByIdAndUpdate(id, { refreshToken: token }, { new: true });
    }
}

module.exports = new UserRepository();
