const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const UserSessionSchema = new Schema({

    user:{
        type: Schema.Types.ObjectId,
        ref: 'User'
    },

    deviceType:{
        Type: String
    },

    os:{
        type: String
    },

    browser:{
        type: String
    },

    deviceBrand:{
        type: String
    }

})

const UserSession = mongoose.model('UserSession',UserSessionSchema);

module.exports = UserSession;