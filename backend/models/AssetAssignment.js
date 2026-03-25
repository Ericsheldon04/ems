const mongoose = require('mongoose');

const assetAssignmentSchema = new mongoose.Schema({
    employee_id: {
        type: mongoose.Schema.ObjectId,
        ref: 'Employee',
        required: true
    },
    product_id: {
        type: mongoose.Schema.ObjectId,
        ref: 'Product',
        required: true
    },
    assigned_quantity: {
        type: Number,
        required: true,
        default: 1
    },
    assigned_at: {
        type: Date,
        default: Date.now
    },
    returned_at: {
        type: Date,
        default: null
    },
    status: {
        type: String,
        enum: ['ASSIGNED', 'RETURNED'],
        default: 'ASSIGNED'
    },
    condition: {
        type: String,
        trim: true,
        default: 'NEW'
    },
    notes: {
        type: String,
        trim: true
    }
}, {
    timestamps: true,
    toJSON: {
        virtuals: true,
        transform: function(doc, ret) {
            ret.id = ret._id;
            delete ret._id;
            delete ret.__v;
            return ret;
        }
    }
});

module.exports = mongoose.model('AssetAssignment', assetAssignmentSchema);
