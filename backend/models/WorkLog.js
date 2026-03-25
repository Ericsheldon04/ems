const mongoose = require('mongoose');

const workLogSchema = new mongoose.Schema({
    employee_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employee',
        required: true
    },
    date: {
        type: String, // YYYY-MM-DD
        required: true
    },
    description: {
        type: String,
        required: true
    },
    hours: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('WorkLog', workLogSchema);
