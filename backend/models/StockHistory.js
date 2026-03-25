const mongoose = require('mongoose');

const stockHistorySchema = new mongoose.Schema({
    product_id: {
        type: mongoose.Schema.ObjectId,
        ref: 'Product',
        required: true
    },
    change_type: {
        type: String,
        enum: ['IN', 'OUT', 'ADJUSTMENT', 'INITIAL'],
        required: true
    },
    quantity_changed: {
        type: Number,
        required: true
    },
    previous_quantity: {
        type: Number,
        required: true
    },
    new_quantity: {
        type: Number,
        required: true
    },
    reason: {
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

module.exports = mongoose.model('StockHistory', stockHistorySchema);
