const TokenBucket = require('../RateLimiter/tockenBucket');
const bucketRefiller = require('../RateLimiter/bucketRefiller');

const bucket = new TokenBucket();
setInterval(()=>bucketRefiller(bucket,3),1000);
const rateLimiter = (req,res,next)=>{

    if(bucket.hasToken){
        bucket.removeToken();
        next();
        return;
    }else{
        return res.status(429).send("Sorry too many requests!")
    }

}

module.exports = rateLimiter;