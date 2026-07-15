const express = require('express');
const Category = require('../models/Category');

const router = express.Router();

// GET all categories
router.get('/', async (req, res, next) => {
    try {
        const categories = await Category.find({}).sort('name');
        res.status(200).json({
            success: true,
            data: categories
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
