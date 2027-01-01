const Redis = require('ioredis') 
require('dotenv').config();

const REDIS_CONNECTION_URL = process.env.REDIS_CONNECTION_URL;
const redis = new Redis(REDIS_CONNECTION_URL);

redis.on("error", error=>{
    console.log("Error while connecting to redis", error)
})

// app.get('/redis', async(req, res)=>{
//   const check = await redis.ping()

//   res.json({
//     "checking_redis": check
//   });
// })


module.exports = redis;