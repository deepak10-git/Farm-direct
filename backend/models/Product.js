const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Product title is required'],
      trim: true
    },
    cropName: {
      type: String,
      required: [true, 'Crop name is required'],
      trim: true
    },
    variety: {
      type: String,
      trim: true,
      default: 'Standard Variety'
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: ['crops', 'vegetables', 'fruits', 'grains', 'pulses', 'spices', 'other'],
        message: '{VALUE} is not a supported category'
      },
      lowercase: true,
      trim: true
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price must be non-negative']
    },
    unit: {
      type: String,
      default: 'kg',
      trim: true
    },
    availableQuantity: {
      type: Number,
      required: [true, 'Available quantity is required'],
      min: [0, 'Quantity cannot be negative']
    },
    minOrderQuantity: {
      type: Number,
      default: 1,
      min: [1, 'Minimum order quantity must be at least 1']
    },
    qualityGrade: {
      type: String,
      enum: ['Grade A+', 'Grade A', 'Grade B'],
      default: 'Grade A'
    },
    harvestDate: {
      type: String,
      default: () => new Date().toISOString().split('T')[0]
    },
    shelfLifeDays: {
      type: Number,
      default: 14
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true
    },
    district: {
      type: String,
      trim: true
    },
    state: {
      type: String,
      trim: true
    },
    coordinates: {
      type: [Number],
      default: [12.9716, 77.5946]
    },
    mandiRefPrice: {
      type: Number,
      default: 0
    },
    mandiRefDate: {
      type: String,
      default: () => new Date().toISOString().split('T')[0]
    },
    mandiMarketName: {
      type: String,
      default: 'APMC Benchmark Mandi'
    },
    isOrganic: {
      type: Boolean,
      default: false
    },
    isSampleData: {
      type: Boolean,
      default: false
    },
    status: {
      type: String,
      enum: ['active', 'hidden', 'sold_out'],
      default: 'active'
    },
    images: {
      type: [String],
      default: []
    },
    description: {
      type: String,
      trim: true
    },
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    farmerId: {
      type: String
    },
    farmerName: {
      type: String,
      trim: true
    },
    farmerPhone: {
      type: String,
      trim: true
    },
    farmName: {
      type: String,
      trim: true
    },
    farmerVerified: {
      type: Boolean,
      default: true
    },
    sampleSeedCode: {
      type: String,
      unique: true,
      sparse: true
    }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = ret._id.toString();
        return ret;
      }
    },
    toObject: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = ret._id.toString();
        return ret;
      }
    }
  }
);

productSchema.virtual('id').get(function () {
  return this._id.toHexString();
});

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
