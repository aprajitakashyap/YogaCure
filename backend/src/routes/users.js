const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { auth, permit } = require('../middlewares/auth');

// admin only: list users
router.get('/', auth, permit('admin'), async (req,res)=>{
  const users = await User.find().select('-password');
  res.json(users);
});

module.exports = router;
