const YogaPose = require('../models/YogaPose');
const { getAllYogaPoses, searchYogaPoses } = require('../services/yogaPoseService');

exports.getPoses = async (req, res) => {
    try {
        const { page = 1, limit = 12, search, difficulty, type } = req.query;

        // Try to get from database first
        const dbCount = await YogaPose.countDocuments();
        
        let allPoses;
        
        if (dbCount > 0) {
            // Use database if it has poses
            const q = {};
            if (search) q.name = { $regex: search, $options: 'i' };
            if (difficulty) q.difficulty = difficulty;
            if (type) q.type = type;

            const skip = (Number(page) - 1) * Number(limit);

            const [items, total] = await Promise.all([
                YogaPose.find(q).skip(skip).limit(Number(limit)),
                YogaPose.countDocuments(q)
            ]);

            return res.json({ 
                data: items, 
                poses: items,
                total, 
                page: Number(page), 
                limit: Number(limit) 
            });
        } else {
            // Use service (default poses or Kaggle) if database is empty
            if (search) {
                allPoses = await searchYogaPoses(search);
            } else {
                allPoses = await getAllYogaPoses();
                
                // Apply filters
                if (difficulty) {
                    allPoses = allPoses.filter(p => p.difficulty === difficulty);
                }
                if (type) {
                    allPoses = allPoses.filter(p => p.type === type);
                }
            }

            // Apply pagination
            const skip = (Number(page) - 1) * Number(limit);
            const paginatedPoses = allPoses.slice(skip, skip + Number(limit));

            return res.json({ 
                data: paginatedPoses,
                poses: paginatedPoses,
                total: allPoses.length, 
                page: Number(page), 
                limit: Number(limit) 
            });
        }
    } catch (err) {
        console.error('Error fetching yoga poses:', err);
        res.status(500).json({ error: 'Failed to fetch yoga poses' });
    }
};
