const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const {
  createComplaint,
  getAllComplaints,
  getMyComplaints,
  getComplaintById,
  updateComplaint,
  updateComplaintStatus,
  assignDepartment,
  addAdminResponse,
  deleteComplaint,
  getDashboardStats,
} = require('../controllers/complaintController');

// Dashboard stats (must be before /:id routes)
router.get('/dashboard/stats', protect, getDashboardStats);

// Complaint routes
router.post('/', protect, createComplaint);
router.get('/', protect, adminOnly, getAllComplaints);
router.get('/my', protect, getMyComplaints);

// Single complaint routes (must come after /my and /dashboard)
router.get('/:id', protect, getComplaintById);
router.put('/:id', protect, adminOnly, updateComplaint);
router.delete('/:id', protect, deleteComplaint);

// Admin action routes
router.put('/:id/status', protect, adminOnly, updateComplaintStatus);
router.put('/:id/assign', protect, adminOnly, assignDepartment);
router.put('/:id/respond', protect, adminOnly, addAdminResponse);

module.exports = router;
