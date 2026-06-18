const express = require('express');
const router = express.Router();
const inquiryController = require('../controllers/inquiryController');
const { authenticateToken, requireRole } = require('../middleware/auth');

router.post('/', authenticateToken, requireRole('student'), inquiryController.createInquiry);
router.get('/my', authenticateToken, requireRole('student'), inquiryController.getMyInquiries);
router.get('/landlord', authenticateToken, requireRole('landlord', 'admin'), inquiryController.getLandlordInquiries);
router.get('/stats', authenticateToken, requireRole('student'), inquiryController.getInquiryStats);
router.put('/:id', authenticateToken, inquiryController.updateInquiryStatus);

module.exports = router;