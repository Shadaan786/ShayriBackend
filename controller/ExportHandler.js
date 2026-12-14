const ExportData = require("../models/Exportdata");
const fs = require('fs');
const {gen} = require('../send');
const {getUser} = require('../service/auth');

const exportHandler=(req, res)=>{

    const {date, format, source} = req.body;
    const token = req.cookies.uid;
    req.user = getUser(token);

    ExportData.create({
        requestedBy:req.user._id,
        date: Date.now(),
        duration: date,
        format: format,
    })
    .then((response)=>{

        const dirName = `./${Date.now()+"_"+req.user._id}`

        fs.mkdirSync(dirName);

        gen({
            jobType: 'export_data_creation',
            payload:{
                userId: req.user._id,
                directory: dirName,
                exportId: response._id
            }
        })

        return res.status(201).json({
            success: true,
            data: 'report reuested successfully'
        })

        
    })
}

const getUserExports=(req,res)=>{
    const token = req.cookies.uid;
    req.user = getUser(token);

    ExportData.find({requestedBy:req.user._id})
    .then((response)=>{
        return res.status(200).json({
            success: true,
            data: response
        })
    }).catch((error)=>{
        return res.status(501).json({
            success: false,
            error: error
        })
    })
}

module.exports = {exportHandler, getUserExports};