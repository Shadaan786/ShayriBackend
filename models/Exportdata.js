const { type } = require('firebase/firestore/pipelines');
const mongoose = require('mongoose');

const Schema  = mongoose.Schema;

const ExportDataSchema = new Schema({

    requestedBy:{
        type: Schema.Types.ObjectId,
        ref: 'User'
    },

    reportName:{
        type: String
    },

    duration:{
        type: String,
    },

    date:{
        type: String
    },

    format:{
        type: String
    },

    status:{
        type: String,
        default: "processing"
    },

    expiresAt:{
        type: Date,
    }

},{timestamps: true})

const ExportData = mongoose.model('ExportData', ExportDataSchema)

module.exports = ExportData;