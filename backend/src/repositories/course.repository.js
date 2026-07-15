const Course = require('../models/Course');

class CourseRepository {
    async create(courseData) {
        return await Course.create(courseData);
    }

    async findById(id) {
        return await Course.findById(id)
            .populate('category', 'name slug')
            .populate('instructor', 'name avatar')
            .populate({
                path: 'sections',
                populate: {
                    path: 'lessons'
                }
            });
    }

    async update(id, updateData) {
        return await Course.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    }

    async searchAndPaginate(filters, search, page, limit, sort) {
        const query = {};

        // 1. Robust Search (regex for partial matching, falling back to text search)
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        // 2. Category filtering (supports direct ObjectId or slug/names array)
        if (filters.category) {
            if (Array.isArray(filters.category)) {
                query.category = { $in: filters.category };
            } else {
                query.category = filters.category;
            }
        }

        // 3. Price filtering
        if (filters.priceType) {
            if (filters.priceType === 'free') {
                query.price = 0;
            } else if (filters.priceType === 'paid') {
                query.price = { $gt: 0 };
            }
        } else if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
            query.price = {};
            if (filters.minPrice !== undefined) query.price.$gte = Number(filters.minPrice);
            if (filters.maxPrice !== undefined) query.price.$lte = Number(filters.maxPrice);
        }

        // 4. Level filtering
        if (filters.level) {
            if (Array.isArray(filters.level)) {
                query.level = { $in: filters.level };
            } else {
                query.level = filters.level;
            }
        }

        // 5. Language filtering
        if (filters.language) {
            query.language = filters.language;
        }

        // 6. Instructor filtering (for dashboard)
        if (filters.instructor) {
            query.instructor = filters.instructor;
        }

        // Only show published courses for catalog, unless checking instructor courses
        if (filters.isPublished !== undefined) {
            query.isPublished = filters.isPublished === 'true' || filters.isPublished === true;
        } else {
            query.isPublished = true;
        }

        const skip = (page - 1) * limit;

        // Parse sorting options
        let sortOption = '-createdAt';
        if (sort === 'rating') sortOption = '-averageRating';
        else if (sort === 'price-asc') sortOption = 'price';
        else if (sort === 'price-desc') sortOption = '-price';
        else if (sort === 'popular') sortOption = '-totalStudents';
        else if (sort) sortOption = sort;

        const courses = await Course.find(query)
            .populate('category', 'name slug')
            .populate('instructor', 'name avatar')
            .sort(sortOption)
            .skip(skip)
            .limit(limit);

        const total = await Course.countDocuments(query);

        return { courses, total };
    }
}

module.exports = new CourseRepository();
