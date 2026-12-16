const ReportProblem = require("../models/ReportProblem");
const { getUser } = require("../service/auth");
const url = require('url');

const reportProblemHandler=(req,res)=>{
    const {problemCategory, probleSeverity, problemSubject, problemDescription} = url.parse(req.url, true).query;
    req.user = getUser(req.cookies.uid);

    ReportProblem.create({
        reportedBy: req.user._id,
        problemCategory,
        problemDescription,
        problemSubject
    })
    .then((response)=>{
        return res.status(201).json({
            success: true,
            message: 'Problem reported successfully'
        })
    }).catch((error)=>{
        console.log('Error while creating problem report in database', error);
        return res.status(501).json({
            success: false,
            error: error
        })
    })
}

module.exports = reportProblemHandler;