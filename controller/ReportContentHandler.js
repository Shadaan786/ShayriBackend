const ReportContent = require("../models/ReportContent");
const { getUser } = require("../service/auth");

const reportContentHandler=(req,res)=>{
    const {contentType, reportDescription, reportReason} = req.body.body;
    
    req.user = getUser(req.cookies.uid);

    ReportContent.create({
        reportedBy: req.user._id,
        contentType: contentType,
        reason: reportReason,
        contentDescription: reportDescription
    })
    .then((response)=>{
        return res.status(201).json({
            success: true,
            message: 'Content reported successfully'
        })
    }).catch((error)=>{
        console.log("Error while creating report content doc in database", error);
        return res.status(501).json({
            success: false,
            message: `Error while creating report content doc in database: ${error}`
        })
    })
}

module.exports = reportContentHandler;