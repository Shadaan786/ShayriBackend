const { response } = require("express");
const ExportData = require("../models/Exportdata");
const { getUser } = require("../service/auth");
const url = require('url');


const reportDownload=(req,res)=>{
const {reportId} = url.parse(req.url, true).query;
const token = req.cookies.uid;
req.user = getUser(token);

ExportData.findOne({_id:reportId})
.then((response)=>{
    if(response.status==='Generated'){
        const fileName = response.reportName;
        if(!fileName){
            return res.status(501).json({
                success: false,
                error: "Error while downloading report"
            })
        }else{
            return res.download(`../ShaayriBackend/${response.reportName}.zip`)
        }
    }else{
        return res.status(201).json({
            success: true,
            message: "Data report is not yet ready"
        })
    }
})

}

module.exports = reportDownload;