const mongoose = require('mongoose');

const salarySchema = new mongoose.Schema({
    employee_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employee',
        required: true
    },
    month: {
        type: String, // Format: YYYY-MM
        required: true
    },
    basic_salary: {
        type: Number,
        required: true
    },
    allowances: {
        type: Number,
        default: 0
    },
    deductions: {
        type: Number,
        default: 0
    },
    net_salary: {
        type: Number,
        required: true
    },
    payment_status: {
        type: String,
        enum: ['paid', 'unpaid', 'pending'],
        default: 'unpaid'
    },
    payment_date: Date
}, {
    timestamps: true
});

salarySchema.index({ employee_id: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('Salary', salarySchema);
