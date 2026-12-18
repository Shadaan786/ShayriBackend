const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const ReportContentSchema = new Schema({

    reportedBy:{
        type: Schema.Types.ObjectId,
        ref: 'User'
    },

    contentType:{
        type: String
    },

    reason:{
        type: String
    },
    
    contentDescription:{
        type: String
    }


})

const ReportContent = mongoose.model('ReportContent', ReportContentSchema);
module.exports = ReportContent;
