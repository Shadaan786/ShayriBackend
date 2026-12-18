const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const RegistrationSchema = new Schema({

    registeredUser:{
        type: String,
        require: true
    },

    userName:{
        type: String
    }
})


const RegisteredUser = mongoose.model('RegisteredUser', RegistrationSchema);

module.exports = RegisteredUser;