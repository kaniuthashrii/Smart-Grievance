const Complaint = require('../models/Complaint');
const { classifyComplaint } = require('../utils/aiClassifier');

// @desc    Create a new complaint
// @route   POST /api/complaints
// @access  Private
const createComplaint = async (req, res, next) => {
  try {
    const { title, description, category, priority } = req.body;

    // Validate required fields
    if (!title || !description) {
      res.status(400);
      throw new Error('Please provide title and description');
    }

    if (title.length < 5) {
      res.status(400);
      throw new Error('Title must be at least 5 characters');
    }

    if (description.length < 10) {
      res.status(400);
      throw new Error('Description must be at least 10 characters');
    }

    // ===== AI Classification =====
    // Auto-classify based on text analysis
    const aiResult = classifyComplaint(title, description);

    const complaint = await Complaint.create({
      title,
      description,
      // Use AI-classified values, but allow user override
      category: category || aiResult.category,
      priority: priority || aiResult.priority,
      department: aiResult.department,
      user: req.user._id,
      status: 'Pending',
    });

    // Populate user info for response
    await complaint.populate('user', 'name email');

    res.status(201).json({
      success: true,
      data: complaint,
      aiClassification: {
        category: aiResult.category,
        priority: aiResult.priority,
        department: aiResult.department,
      },
      message: 'Complaint submitted successfully. AI has classified it automatically.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all complaints (Admin only)
// @route   GET /api/complaints
// @access  Private/Admin
const getAllComplaints = async (req, res, next) => {
  try {
    const { status, category, priority, search, page = 1, limit = 10 } = req.query;

    // Build filter query
    const query = {};

    if (status) query.status = status;
    if (category) query.category = category;
    if (priority) query.priority = priority;

    // Search in title and description
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const total = await Complaint.countDocuments(query);

    const complaints = await Complaint.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      data: complaints,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in user's complaints
// @route   GET /api/complaints/my
// @access  Private
const getMyComplaints = async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 10 } = req.query;

    const query = { user: req.user._id };

    if (status) query.status = status;

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const total = await Complaint.countDocuments(query);

    const complaints = await Complaint.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      data: complaints,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single complaint by ID
// @route   GET /api/complaints/:id
// @access  Private
const getComplaintById = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('user', 'name email')
      .populate('timeline.updatedBy', 'name email');

    if (!complaint) {
      res.status(404);
      throw new Error('Complaint not found');
    }

    // Only allow the complaint owner or admin to view it
    if (
      complaint.user._id.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      res.status(403);
      throw new Error('Not authorized to view this complaint');
    }

    res.status(200).json({
      success: true,
      data: complaint,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update complaint (status, department, admin response)
// @route   PUT /api/complaints/:id
// @access  Private/Admin
const updateComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      res.status(404);
      throw new Error('Complaint not found');
    }

    const { status, department, adminResponse, priority } = req.body;

    // Update fields if provided
    if (status && ['Pending', 'In Progress', 'Resolved'].includes(status)) {
      // Add timeline entry for status change
      complaint.timeline.push({
        status,
        message: `Status changed to ${status}`,
        updatedBy: req.user._id,
        timestamp: new Date(),
      });
      complaint.status = status;
    }

    if (department) {
      complaint.department = department;
    }

    if (adminResponse) {
      complaint.adminResponse = adminResponse;
    }

    if (priority && ['Low', 'Medium', 'High'].includes(priority)) {
      complaint.priority = priority;
    }

    const updatedComplaint = await complaint.save();
    await updatedComplaint.populate('user', 'name email');
    await updatedComplaint.populate('timeline.updatedBy', 'name email');

    res.status(200).json({
      success: true,
      data: updatedComplaint,
      message: 'Complaint updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update complaint status only
// @route   PUT /api/complaints/:id/status
// @access  Private/Admin
const updateComplaintStatus = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      res.status(404);
      throw new Error('Complaint not found');
    }

    const { status } = req.body;

    if (!status || !['Pending', 'In Progress', 'Resolved'].includes(status)) {
      res.status(400);
      throw new Error('Invalid status. Must be Pending, In Progress, or Resolved');
    }

    complaint.timeline.push({
      status,
      message: `Status updated to ${status}`,
      updatedBy: req.user._id,
      timestamp: new Date(),
    });
    complaint.status = status;

    const updatedComplaint = await complaint.save();
    await updatedComplaint.populate('user', 'name email');

    res.status(200).json({
      success: true,
      data: updatedComplaint,
      message: `Status updated to ${status}`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign department to complaint
// @route   PUT /api/complaints/:id/assign
// @access  Private/Admin
const assignDepartment = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      res.status(404);
      throw new Error('Complaint not found');
    }

    const { department } = req.body;

    if (!department) {
      res.status(400);
      throw new Error('Department is required');
    }

    complaint.department = department;
    complaint.timeline.push({
      status: complaint.status,
      message: `Assigned to ${department}`,
      updatedBy: req.user._id,
      timestamp: new Date(),
    });

    const updatedComplaint = await complaint.save();
    await updatedComplaint.populate('user', 'name email');

    res.status(200).json({
      success: true,
      data: updatedComplaint,
      message: `Complaint assigned to ${department}`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add admin response to complaint
// @route   PUT /api/complaints/:id/respond
// @access  Private/Admin
const addAdminResponse = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      res.status(404);
      throw new Error('Complaint not found');
    }

    const { response } = req.body;

    if (!response) {
      res.status(400);
      throw new Error('Response text is required');
    }

    complaint.adminResponse = response;
    complaint.timeline.push({
      status: complaint.status,
      message: 'Admin response added',
      updatedBy: req.user._id,
      timestamp: new Date(),
    });

    const updatedComplaint = await complaint.save();
    await updatedComplaint.populate('user', 'name email');

    res.status(200).json({
      success: true,
      data: updatedComplaint,
      message: 'Response added successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a complaint
// @route   DELETE /api/complaints/:id
// @access  Private (owner or admin)
const deleteComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      res.status(404);
      throw new Error('Complaint not found');
    }

    // Only allow owner or admin to delete
    if (
      complaint.user.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      res.status(403);
      throw new Error('Not authorized to delete this complaint');
    }

    await Complaint.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Complaint deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard stats
// @route   GET /api/dashboard/stats
// @access  Private
const getDashboardStats = async (req, res, next) => {
  try {
    // Build query based on role
    const query = req.user.role === 'admin' ? {} : { user: req.user._id };

    const [totalComplaints, pending, inProgress, resolved] = await Promise.all([
      Complaint.countDocuments(query),
      Complaint.countDocuments({ ...query, status: 'Pending' }),
      Complaint.countDocuments({ ...query, status: 'In Progress' }),
      Complaint.countDocuments({ ...query, status: 'Resolved' }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalComplaints,
        pending,
        inProgress,
        resolved,
        rejected: 0, // Can be added later
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};
