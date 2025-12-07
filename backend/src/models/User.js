const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name: {type:String, required:true, trim:true},
  email: {type:String, required:true, unique:true, lowercase:true, trim:true},
  password: {type:String, required:true, select:false, minlength:6},
  role: {type:String, enum:['admin','trainer','user'], default:'user'},
  onboardingCompleted: {type:Boolean, default:false},
  isApproved: {type:Boolean, default:false}, // Admin approval required
  approvedBy: {type: mongoose.Schema.Types.ObjectId, ref: 'User'}, // Admin who approved
  approvedAt: {type:Date},
  passwordResetToken: {type:String},
  passwordResetExpires: {type:Date},
  reminderPreferences: {
    routineReminders: {type:Boolean, default:true},
    progressReminders: {type:Boolean, default:true},
    emailReminders: {type:Boolean, default:true}
  },
  createdAt: {type:Date, default: Date.now},
  updatedAt: {type:Date, default: Date.now}
});

// Indexes for better query performance
UserSchema.index({ email: 1 });
UserSchema.index({ role: 1 });

UserSchema.pre('save', async function(next){
  if(!this.isModified('password')) {
    this.updatedAt = Date.now();
    return next();
  }
  if(this.password.length < 6) {
    return next(new Error('Password must be at least 6 characters'));
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  this.updatedAt = Date.now();
  next();
});

UserSchema.methods.comparePassword = function(candidate){
  return bcrypt.compare(candidate, this.password);
};

UserSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', UserSchema);
