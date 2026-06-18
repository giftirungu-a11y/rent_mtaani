const Property = require('../models/Property');
const db = require('../config/db');

exports.createProperty = async (req, res) => {
  try {
    // Only landlords and admin can create properties
    if (req.user.role !== 'landlord' && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only landlords can create properties.' });
    }

    const landlordId = req.user.role === 'admin' ? req.body.landlord_id : req.user.id;
    
    const property = await Property.create({
      ...req.body,
      landlord_id: landlordId
    });
    
    res.status(201).json({ message: 'Property created successfully!', property });
  } catch (err) {
    console.error('Create property error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

exports.getAllProperties = async (req, res) => {
  try {
    const { location, minPrice, maxPrice, property_type_id, bedrooms } = req.query;
    const properties = await Property.findAll({ 
      location, minPrice, maxPrice, property_type_id, bedrooms 
    });
    res.json(properties);
  } catch (err) {
    console.error('Get properties error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

exports.getPropertyById = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    
    if (!property) {
      return res.status(404).json({ error: 'Property not found.' });
    }
    
    res.json(property);
  } catch (err) {
    console.error('Get property error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

exports.updateProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    
    if (!property) {
      return res.status(404).json({ error: 'Property not found.' });
    }
    
    // Check permission
    if (req.user.role !== 'admin' && property.landlord_id !== req.user.id) {
      return res.status(403).json({ error: 'You can only edit your own properties.' });
    }
    
    const updated = await Property.update(req.params.id, req.body);
    res.json({ message: 'Property updated!', property: updated });
  } catch (err) {
    console.error('Update property error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

exports.deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    
    if (!property) {
      return res.status(404).json({ error: 'Property not found.' });
    }
    
    if (req.user.role !== 'admin' && property.landlord_id !== req.user.id) {
      return res.status(403).json({ error: 'You can only delete your own properties.' });
    }
    
    await Property.delete(req.params.id);
    res.json({ message: 'Property deleted successfully.' });
  } catch (err) {
    console.error('Delete property error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};

exports.searchProperties = async (req, res) => {
  try {
    const { q } = req.query;
    const properties = await Property.search(q);
    res.json(properties);
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
};