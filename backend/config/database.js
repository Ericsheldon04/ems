const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI);
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
        return true;
    } catch (error) {
        console.error(`❌ MongoDB connection error: ${error.message}`);
        return false;
    }
};

// Placeholder for SQLite compatibility during transition
const db = {
    serialize: (cb) => cb(),
    run: (sql, cb) => { if (cb) cb(); },
};

const runAsync = async () => {
    console.warn('⚠️ SQLite runAsync called while in MongoDB mode');
    return { lastID: null, changes: 0 };
};

const getAsync = async () => {
    console.warn('⚠️ SQLite getAsync called while in MongoDB mode');
    return null;
};

const allAsync = async () => {
    console.warn('⚠️ SQLite allAsync called while in MongoDB mode');
    return [];
};

module.exports = {
    connectDB,
    testConnection: connectDB, // For backward compatibility in server.js
    db,
    runAsync,
    getAsync,
    allAsync
};
