const TokenBucket = require('./tockenBucket');

// const bucket = new TokenBucket;
const bucketRefiller=(bucket, tokenNumber)=>{

    // console.log("Token Bucket refiller running!");
    for(i = 1; i<=tokenNumber; i++){
        //checking if bucket is not full
        if(!bucket.isFull){
            // console.log("Filling bucket");
            bucket.fillBucket();
        }else{
            // console.log("Bucket is full");
            continue;
        }
    }
}

module.exports = bucketRefiller;