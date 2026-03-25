const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');

const initMongo = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB for initialization');

        // Check if admin already exists
        const adminExists = await User.findOne({ username: 'admin' });
        if (adminExists) {
            console.log('⚠️ Admin user already exists. Skipping...');
            process.exit(0);
        }

        // Create admin user
        const hashedPassword = await bcrypt.hash('admin123', 10);
        await User.create({
            username: 'admin',
            email: 'admin@company.com',
            password: hashedPassword,
            role: 'admin'
        });

        console.log('✅ Admin user created successfully');
        console.log('📧 Email: admin@company.com');
        console.log('🔑 Password: admin123');
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Error initializing MongoDB:', error.message);
        process.exit(1);
    }
};

initMongo();
