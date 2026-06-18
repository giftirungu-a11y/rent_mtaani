const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/AuthController');

// Regular user routes (admin blocked)
router.post('/signup', AuthController.signup);
router.post('/login', AuthController.login);
router.post('/generate-otp', AuthController.generateOtp);
router.post('/verify-phone', AuthController.verifyPhone);

// Admin login (separate endpoint)
router.post('/admin/login', AuthController.adminLogin);

module.exports = router;