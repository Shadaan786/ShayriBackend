const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const ReportUserSchema = new Schema({

    reportedUser:{
        type: Schema.Types.ObjectId,
        ref: 'User'
    },

    reportedBy:{
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
},{timestamps:true})

const ReportUser = mongoose.model('ReportUser', ReportUserSchema);

module.exports = ReportUser; 


