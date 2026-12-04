const express = require('express');
const router = express.Router();
const { Enquiry } = require('../models');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// @route   POST /api/enquiries
// @desc    Submit a contact / general enquiry
// @access  Public
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, enquiryType, subject, message } = req.body;

    if (!name || !email || !phone || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in all required fields (name, email, phone, subject, message).'
      });
    }

    const emailTrimmed = String(email).trim().toLowerCase();
    if (!emailTrimmed.includes('@')) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
    }

    const created = await Enquiry.create({
      name: String(name).trim(),
      email: emailTrimmed,
      phone: String(phone).trim(),
      enquiryType: enquiryType || 'general',
      subject: String(subject).trim(),
      message: String(message).trim(),
      status: 'new',
      adminNote: ''
    });

    return res.status(201).json({
      success: true,
      message: 'Thank you! Your enquiry has been received. Our team will get back to you shortly.',
      data: created
    });
  } catch (error) {
    console.error('Create enquiry error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/enquiries
// @desc    Get all customer enquiries (Admin)
// @access  Private/Admin
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const enquiries = await Enquiry.findAll({ order: [['createdAt', 'DESC']] });
    return res.json({ success: true, count: enquiries.length, data: enquiries });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/enquiries/:id/status
// @desc    Update enquiry status / admin note (Admin)
// @access  Private/Admin
router.put('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status, adminNote } = req.body;
    const enquiry = await Enquiry.findByPk(req.params.id);
    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found' });
    }

    if (status && ['new', 'in_progress', 'resolved'].includes(status)) {
      enquiry.status = status;
    }
    if (adminNote !== undefined) {
      enquiry.adminNote = String(adminNote);
    }

    await enquiry.save();
    return res.json({ success: true, data: enquiry });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;

