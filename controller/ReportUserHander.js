const { error } = require('winston');
const ReportUser = require('../models/ReportUsers');
const {getUser} = require('../service/auth');


const reportUser=(req,res)=>{

    const token = req.cookies.uid;
    req.user = getUser(token);

    const {reportUserId} = req.body;

    ReportUser.create({reportedUser:reportUserId,reportedBy:req.user._id})
    .then((response)=>{
        return res.status(201).json({
            success: true,
            message: "User reported successfully"
        })
    }).catch((error)=>{
        console.log("error while reporting a user", error);
        return res.status(501).json({
            success: false,
            error: error
        })
    })
}

const getReportedUsers=(req,res)=>{
    const token = req.cookies.uid;
    req.user = getUser(token);

    ReportUser.find({reportedBy: req.user._id}).populate('reportedUser')
    .then((response)=>{
        return res.status(200).json({
            success: true,
            message: "Reported users found successfully",
            content: response
        })
    }).catch((error)=>{
        console.error("Error while searching for reported users", error);

        return res.status(501).json({
            success: false,
            error: error
        })
    })
}

const unBlockUser=(req,res)=>{
    req.user = getUser(req.cookies.uid);

    const {blockedUserId} = req.body;

    ReportUser.deleteOne({reportedBy:req.user._id,reportedUser:blockedUserId})
    .then((reponse)=>{
        return res.status(201).json({
            success: true,
            message: "User unblocked successfully"
        })
    }).catch((error)=>{
        console.log("Error while unblocking the user:", error);
        return res.status(501).json({
            success: false,
            error: error
        })
    })
}

module.exports = {reportUser, getReportedUsers, unBlockUser};