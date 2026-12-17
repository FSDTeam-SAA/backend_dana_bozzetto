import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { createRequire } from 'module';

var require = createRequire(import.meta.url);
var module = { exports: {} };

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please provide a valid email',
    ],
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: 6,
    select: false, 
  },
  role: {
    type: String,
    enum: ['client', 'team_member', 'admin'],
    default: 'client',
  },
  employeeId: {
    type: String,
    unique: true,
    sparse: true, 
  },
  clientId: {
    type: String,
    unique: true,
    sparse: true,
  },
  companyName: {
    type: String,
  },
  address: {
    type: String,
  },
  phoneNumber: {
    type: String,
  },
  avatar: {
    public_id: {
      type: String,
      default: ''
    },
    url: {
      type: String,
      default: 'https://via.placeholder.com/150' 
    }
  },
  settings: {
    notifications: {
      messages: { type: Boolean, default: true },
      approvals: { type: Boolean, default: true },
      milestones: { type: Boolean, default: true },
      projectUpdates: { type: Boolean, default: true },
      invoices: { type: Boolean, default: true } 
    },
    language: { type: String, default: 'English (US)' }
  },
  isVerified: {
    type: Boolean,
    default: false, 
  },
  resetPasswordToken: String,
  resetPasswordExpire: Date,
}, {
  timestamps: true,
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);

export default User;
