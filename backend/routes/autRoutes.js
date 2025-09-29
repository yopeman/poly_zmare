const express = require('express');
const router = express.Router();
const User = require('../models/admins');
const jwt = require('jsonwebtoken');
const sendEmail = require('../utils/sendEmail');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

// Register a new user (admin)      
router.post('/forgot-password', forgotPassword);
router.patch('/reset-password/:token', resetPassword);
module