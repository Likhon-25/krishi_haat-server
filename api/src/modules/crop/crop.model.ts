import mongoose from 'mongoose';

const cropSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  category: {
    type: String,
    required: true,
    enum: [
      'Vegetables',
      'Fruits',
      'Rice & Paddy',
      'Pulses',
      'Spices',
      'Oilseeds',
      'Cereals & Grains',
      'Flowers',
      'Herbs',
      'Nuts',
      'Sugar Crops',
      'Other Crops',
    ],
  },
  image: { type: String },
  season: { type: String },
  description: { type: String },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

const Crop = mongoose.model('Crop', cropSchema, 'crops');

export default Crop;
