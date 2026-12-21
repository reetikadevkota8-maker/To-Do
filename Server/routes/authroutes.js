const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../model/user');

// signup
router.post('/signup', async(req,res,next)=>{
    const { username, email, password } = req.body ?? {};
    const normalizedUsername = typeof username === 'string' ? username.trim() : '';
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (!normalizedUsername || !normalizedEmail || typeof password !== 'string' || !password) {
        return res.status(400).json({ message: 'Name, a valid email address, and password are required.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return res.status(400).json({ message: 'Please provide a valid email address.' });
    }

    try{
        const existingUser = await User.findOne({
            $or: [{ username: normalizedUsername }, { email: normalizedEmail }]
        });
        if (existingUser) {
            return res.status(409).json({ message: 'An account with that name or email already exists.' });
        }

        await User.create({ username: normalizedUsername, email: normalizedEmail, password });
        res.status(201).json({message:'User created Successfully'});
    }catch(err){
        if (err?.code === 11000) {
            return res.status(409).json({ message: 'An account with that name or email already exists.' });
        }
        if (err?.name === 'ValidationError') {
            return res.status(400).json({ message: 'Please check the account details and try again.' });
        }
        next(err);
    }
});

//login

router.post('/login', async(req,res,next) => {
    try{
        const { identifier, password } = req.body ?? {};
        if (typeof identifier !== 'string' || typeof password !== 'string' || !identifier || !password) {
            return res.status(400).json({ message: 'Email or username and password are required.' });
        }
        const normalizedIdentifier = identifier.trim();
        const user = await User.findOne({
            $or:[{email:normalizedIdentifier.toLowerCase()},{username:normalizedIdentifier}]
        });
        if(!user || !(await user.comparePassword(password))){
            return res.status(401).json({message:'Invalid Credential'});
        }

        const token = jwt.sign({
            id:user._id,email:user.email, username:user.username
        }, process.env.JWT_SECRET,{expiresIn:'1h'});
        res.json({token})
    }catch(err){
        next(err);
    }
});

module.exports = router;