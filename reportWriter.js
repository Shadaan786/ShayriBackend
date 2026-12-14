const fs = require('fs')
const {Readable} = require('stream')
const dataFetcher = require('./dataFetcher');
const { error } = require('console');
const { buffer } = require('stream/consumers');

const reportWriter=async(segment, userId, folderName)=>{

    let data;

    try{
     data = await dataFetcher(segment, userId);
     data = JSON.stringify(data,null,2);
    }catch(error){
        console.error("Error while getting segment data", error)
        return;
    }

    return new Promise(function(resolve, reject){

        if(!data)return

      //   console.log("See data////////////////////////////////////////////////////////////////////////", data)

      //   const readableStream = fs.createReadStream()
        const writeableStream = fs.createWriteStream(`${folderName}/${segment}.json`);


     

     writeableStream.on('error',()=>{
        console.error(`Error while writing ${segment} segment`, error);
        return reject(error);
     })

     writeableStream.on('finish',()=>{
        console.log(`Successfully written ${segment} segment`);
        resolve()
     })

     writeableStream.end(data,()=>{
        console.log(`Successfully ended writing the report for ${segment} segment`);
        return resolve();
     });
     
     
     

    })
}


module.exports = reportWriter;