const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
    username:{type:String, required:true, unique:true},
    email:{type:String, required:true, unique:true},
    password:{type:String, required:true}
});

// Hash password before save
UserSchema.pre('save', async function(){
    if (!this.isModified('password')) return;
    this.password = await bcrypt.hash(this.password,10)
});

//compare password
UserSchema.methods.comparePassword = function(candidate){
    return bcrypt.compare(candidate, this.password);
};
module.exports = mongoose.model('User', UserSchema)