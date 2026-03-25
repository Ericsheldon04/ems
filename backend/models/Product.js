const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide product name'],
        trim: true
    },
    quantity: {
        type: Number,
        required: [true, 'Please provide quantity'],
        default: 0
    },
    price: {
        type: Number,
        required: [true, 'Please provide price'],
        default: 0
    },
    category: {
        type: String,
        required: [true, 'Please provide category'],
        trim: true
    },
    supplier: {
        type: String,
        trim: true
    },
    image: {
        type: String,
        default: null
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

module.exports = mongoose.model('Product', productSchema);
