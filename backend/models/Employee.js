const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide employee name'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Please provide employee email'],
        unique: true,
        trim: true,
        lowercase: true
    },
    phone: String,
    photo_url: String,
    role: String,
    salary: {
        type: Number,
        default: 0
    },
    joining_date: {
        type: Date,
        required: [true, 'Please provide joining date']
    },
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'active'
    }
}, {
    timestamps: true
});

employeeSchema.virtual('id').get(function() {
    return this._id.toHexString();
});

employeeSchema.set('toJSON', { virtuals: true });
employeeSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Employee', employeeSchema);
