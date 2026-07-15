const express = require('express');
const authController = require('../controllers/auth.controller');
const validate = require('../middlewares/validate.middleware');
const { registerDto, loginDto } = require('../dto/auth.dto');

const router = express.Router();

router.post('/register', validate(registerDto), authController.register);
router.post('/login', validate(loginDto), authController.login);
router.post('/logout', authController.logout);
router.post('/refresh', authController.refresh);

module.exports = router;
