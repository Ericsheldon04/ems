const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
    employee_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employee',
        required: true
    },
    date: {
        type: String, // Keep as string "YYYY-MM-DD" for easy matching
        required: true
    },
    status: {
        type: String,
        enum: ['present', 'absent', 'half-day', 'leave'],
        required: true
    },
    remarks: String,
    punch_in: String,
    punch_out: String,
    work_hours: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Ensure a compound unique index on employee_id and date
attendanceSchema.index({ employee_id: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
