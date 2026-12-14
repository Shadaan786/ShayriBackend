const { default: mongoose } = require("mongoose");
const ExportData = require("./models/Exportdata");
const fs = require('fs');

const changeStreamListener=async(check)=>{

    if(!check) return;

    await mongoose.connection.db.command({
        collMod: "exportdatas",
        changeStreamPreAndPostImages: {enabled: true}
    });

    const pipeline = [
        {$match:{operationType:{$in:["delete"]}}},
    ];

    const changeStream = ExportData.watch(pipeline,{
        fullDocument: "updateLookup",
        fullDocumentBeforeChange: "required",
    });

    changeStream.on("change",async(change)=>{
        console.log("change detected", change.operationType);

        if(change.operationType === 'delete'){
            fs.unlinkSync(`./${change.fullDocumentBeforeChange.reportName}.zip`);
            fs.rmSync(`./${change.fullDocumentBeforeChange.reportName}`,{recursive: true});
        }
    })



}

module.exports = {changeStreamListener};