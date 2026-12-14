const fs = require('fs');
const {ZipArchive} = require('archiver');
const archiver=async(directory)=>{

    return new Promise(function(resolve,reject){




    const sourceFile = directory;
    const output = fs.createWriteStream(`${directory}.zip`);
    const archive = new ZipArchive({
  zlib: { level: 5 }, // Sets the compression level.
});

// output.on("close", ()=> {
// //   console.log(archive.pointer() + " total bytes");
//   console.log("successfully archieved");
// });

output.on("end", ()=> {
  console.log("successfully archieved");
  return resolve()
});

output.on('finish',()=>{
    console.log("successfully archieved..............................................................");
    return resolve()
})

archive.on("error",(error)=> {
  console.log("Error while archieving",error);
  return reject(error)
});

archive.pipe(output);

archive.directory(directory, "user-report");

archive.finalize();

    })

}

module.exports = archiver;