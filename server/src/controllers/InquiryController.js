const Inquiry = require('../models/Inquiry');
const Property = require('../models/Property');

exports.createInquiry = async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ error: 'Only students can send inquiries.' });
    }

    const { property_id, message, preferred_contact } = req.body;
    
    // Check if property exists
    const property = await Property.findById(property_id);
    if (!property) {
      return res.status(404).json({ error: 'Property not found.' });
    }

    const inquiry = await Inquiry.create({
      property_id,
      student_id: req.user.id,
      message,
      preferred_contact
    });

    res.status(201).json({ message: 'Inquiry sent successfully!', inquiry });
  } catch (err) {
    console.error('Create inquiry error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

exports.getMyInquiries = async (req, res) => {
  try {
    const inquiries = await Inquiry.findByStudent(req.user.id);
    res.json(inquiries);
  } catch (err) {
    console.error('Get inquiries error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

exports.getLandlordInquiries = async (req, res) => {
  try {
    if (req.user.role !== 'landlord' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only landlords can view inquiries.' });
    }
    const inquiries = await Inquiry.findByLandlord(req.user.id);
    res.json(inquiries);
  } catch (err) {
    console.error('Get landlord inquiries error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

exports.updateInquiryStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const inquiry = await Inquiry.findById(id);
    if (!inquiry) {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }

    // Check permission (only landlord who owns the property)
    const property = await Property.findById(inquiry.property_id);
    if (req.user.role !== 'admin' && property.landlord_id !== req.user.id) {
      return res.status(403).json({ error: 'You can only update inquiries for your properties.' });
    }

    const updated = await Inquiry.updateStatus(id, status);
    res.json({ message: 'Inquiry updated!', inquiry: updated });
  } catch (err) {
    console.error('Update inquiry error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

exports.getInquiryStats = async (req, res) => {
  try {
    const stats = await Inquiry.getStats(req.user.id);
    res.json(stats);
  } catch (err) {
    console.error('Get stats error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};