const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Complaint title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },
    category: {
      type: String,
      enum: ['Technical', 'Administrative', 'Urgent'],
      default: 'Technical',
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Medium',
    },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Resolved'],
      default: 'Pending',
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    department: {
      type: String,
      default: 'General',
    },
    adminResponse: {
      type: String,
      default: '',
    },
    timeline: [
      {
        status: {
          type: String,
          enum: ['Pending', 'In Progress', 'Resolved'],
        },
        message: String,
        updatedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        timestamp: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true, // createdAt + updatedAt
  }
);

// Add timeline entry when complaint is created
complaintSchema.pre('save', function () {
  if (this.isNew) {
    this.timeline.push({
      status: 'Pending',
      message: 'Complaint submitted',
      timestamp: new Date(),
    });
  }
});

module.exports = mongoose.model('Complaint', complaintSchema);
