const mongoose = require("mongoose");
const Business = require("../models/Business");

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const requiredFields = [
  "name",
  "category",
  "description",
  "address",
  "location",
  "phone",
];

function validateBusinessInput(body) {
  const missing = requiredFields.filter(
    (field) =>
      typeof body[field] !== "string" || body[field].trim().length === 0
  );

  if (missing.length > 0) {
    const error = new Error(`Missing required fields: ${missing.join(", ")}`);
    error.statusCode = 400;
    error.code = "VALIDATION_ERROR";
    error.details = missing;
    throw error;
  }
}

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

exports.listBusinesses = async (req, res, next) => {
  try {
    const filter = {};
    const { search, category, location } = req.query;

    if (typeof search === "string" && search.trim()) {
      const searchRegex = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [{ name: searchRegex }, { description: searchRegex }];
    }

    if (typeof category === "string" && category.trim()) {
      filter.category = new RegExp(`^${escapeRegex(category.trim())}$`, "i");
    }

    if (typeof location === "string" && location.trim()) {
      filter.location = new RegExp(`^${escapeRegex(location.trim())}$`, "i");
    }

    const businesses = await Business.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: businesses });
  } catch (error) {
    next(error);
  }
};

exports.getBusiness = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        error: { code: "INVALID_ID", message: "Invalid business ID" },
      });
    }

    const business = await Business.findById(req.params.id);
    if (!business) {
      return res.status(404).json({
        success: false,
        error: { code: "NOT_FOUND", message: "Business not found" },
      });
    }

    res.status(200).json({ success: true, data: business });
  } catch (error) {
    next(error);
  }
};

exports.createBusiness = async (req, res, next) => {
  try {
    validateBusinessInput(req.body);
    const business = await Business.create(req.body);
    res.status(201).json({ success: true, data: business });
  } catch (error) {
    next(error);
  }
};

exports.updateBusiness = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        error: { code: "INVALID_ID", message: "Invalid business ID" },
      });
    }

    validateBusinessInput(req.body);
    const business = await Business.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!business) {
      return res.status(404).json({
        success: false,
        error: { code: "NOT_FOUND", message: "Business not found" },
      });
    }

    res.status(200).json({ success: true, data: business });
  } catch (error) {
    next(error);
  }
};

exports.deleteBusiness = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        error: { code: "INVALID_ID", message: "Invalid business ID" },
      });
    }

    const business = await Business.findByIdAndDelete(req.params.id);
    if (!business) {
      return res.status(404).json({
        success: false,
        error: { code: "NOT_FOUND", message: "Business not found" },
      });
    }

    res.status(200).json({
      success: true,
      data: { id: business._id, message: "Business deleted" },
    });
  } catch (error) {
    next(error);
  }
};
