const zlib = require('node:zlib');
const fs = require('fs');

const reportCompressor = (directory) => {

    return new Promise(function (resolve, reject) {

        const source = fs.createReadStream(`${directory}.zip`);
        const destination = fs.createWriteStream(`${directory}.br`);

        let compress = zlib.createBrotliCompress();

        source.on('error',(error)=>{
            console.log("Error while source reading directory for compression",error);
            return reject(error);
        })

        destination.on('finish', () => {
            console.log("Finished compressing report folder");
            return resolve()
        })
        destination.on('error',()=>{
            console.log("Error while compressing report folder",error);
            return reject(error);
        })
        source.pipe(compress).pipe(destination);



    })


}

module.exports = reportCompressor;