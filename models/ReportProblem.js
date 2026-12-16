const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const ReportProblemSchema = new Schema({

    reportedBy:{
        type: Schema.Types.ObjectId,
        ref: 'User'
    },

    problemCategory:{
        type: String,
        require: true
    },

    problemSubject:{
        type: String,
        require: true
    },

    problemDescription:{
        type: String,
        require: true
    }
},{timestamps: true})

const ReportProblem = mongoose.model('ReportProblem',ReportProblemSchema);

module.exports = ReportProblem;