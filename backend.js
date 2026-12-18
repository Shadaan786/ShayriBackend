require("./logging-instrumentation");
require("dotenv").config();
console.log("Port from env:", process.env.PORT);
const http = require('http');
const express = require("express");
const status = require("express-status-monitor");
const cookieParser = require('cookie-parser')
const {spawn} = require('child_process');



// const shayri = require("./shayri.json")
const cors = require("cors");
const mongoose = require("mongoose");
// const Shayri = require('./models/Shayri');
const { stayLoggedIn } = require('./middleware/auth')

const app =express();
app.use(express.json());
const url = require('url');
const path = require("path");
const server = http.createServer(app)

const userRoute = require('./routes/signup');
const userRoute2 = require('./routes/login');
const kalamRoute = require('./routes/kalamRoute');
const Kalam = require('./models/Kalam');
const User = require('./models/User')
const {setUser, getUser} = require('./service/auth');
const streakRoute = require('./routes/StreakRoute');
const Streak = require("./models/Streak")
const { handleSearch } = require("./controller/searchController")
const { handleCommunity} = require("./controller/CommunityController")
const Community = require('./models/Community')
const {commentController, editComment} = require('./controller/commentController')  
const {upload} = require("./middleware/multer");
const {cloudfareUploader} = require("./utilities/cloudfareUploader")
const {albumController} = require("./controller/AlbumController")
const Album = require('./models/Album');
const {clearVoice} = require('./middleware/clearVoice');
const {audioWave} = require("./middleware/audiowave");
const { cloudinaryAudio } = require("./utilities/cloudinaryAudio");
const {albumCoverController} = require("./controller/AlbumController");
const {handleUserProfile} = require("./controller/userController");
const {handleFollow, getFollowers, handleUnfollow} = require('./controller/followController');
const tracker = require('./controller/userTracker');
const sendMail  = require('./service/mailer')
const workerStarter = require('./jobProcessor');
const {messenger, message} = require('./firebase')
const {mq} = require('./send')
const {gen} = require('./send');
const reciever = require('./reciever');
const { lookupService } = require("dns");
const {handleUserLogout} = require('./controller/userController')
const {offlineNotificationHandler} = require('./controller/offlineNotificationController')
require('./Schedulers/scheduler')
const Kotw = require('./models/KalamOfTheDay');
const {upload2} = require('./middleware/multipleMulter')
const {mediaQueue} = require('./mediaQueue');
const {mediaQueueConsumer} = require('./mediaQueueConsumer');
const mediaHandler = require('./controller/mediaHandler');
const winston = require("winston");
const {devLogger} = require("./loggers/devLogger");
const {handleKalamSearch} = require('./controller/searchController');
const {handleAlbumSearch} = require('./controller/searchController');
const redis = require("./redis");
const {otp_validator} = require('./controller/userController');
const {resendOtp} = require('./controller/userController')
const logger = devLogger();
const {savingKalam, savedKalams} = require('./controller/savedKalamsController');
const {ObjectId} = require("mongoose");
const UserNotification = require("./models/Notifications");
const {handleProfilePicDeletion} = require('./controller/userController');
const { handleProfileCoverDeletion} = require('./controller/userController');
const {userPostHandler} = require('./controller/UserPostHandler');
const {getUserPosts} = require('./controller/UserPostHandler');
const {fetchUserComments} = require('./controller/commentController')
const {handleAlbumLike} = require('./controller/AlbumController');
const featuredAlbum = require('./controller/featuredAlbumController');
const AllTimeFavourite = require('./controller/AllTimeFavouriteAlbumController');
const {allowedNotificationsHandler} = require('./controller/offlineNotificationController');
const {handlePasswordReset} = require('./controller/userController');
const {verifyOtpForPasswordReset} = require('./controller/userController');
const {handleNewPassword} = require('./controller/userController');
const {deleteUserAccount} = require('./controller/userController');
const {getSpecifiedUser} = require('./controller/userController');
const {getUserKalams} = require('./controller/kalamController');
const {getTutorialInfo, updateTutorial} = require('./controller/tutorialController');
const {reportKalam} = require('./controller/kalamReportController');
const {notInterestedKalam} = require('./controller/NotInterestedKalamController');
const ReportedKalam = require("./models/ReportedKalam");
const NotInterestedKalam = require("./models/NotInterestedKalams");
const {PostLikeController} = require('./controller/PostLikeController');
const {userLikedPosts} = require('./controller/PostLikeController');
const {reportPost} = require('./controller/postReportController');
const {notInterestedPost} = require('./controller/NotInterestedPostController');
const {albumCoverDelete} = require('./controller/AlbumController');
const {albumBgCoverDelete} = require('./controller/AlbumController');
const {getSpecificPost} = require('./controller/UserPostHandler');
const TokenBucket = require('./RateLimiter/tockenBucket');
const bucketRefiller = require('./RateLimiter/bucketRefiller');
const rateLimiter = require('./middleware/rateLimiter');
const {exportHandler} = require('./controller/ExportHandler');
const reportDownload = require("./controller/reportDownloadHandler");
const {getUserExports} = require('./controller/ExportHandler');
const {changeStreamListener} = require('./changeStream');
const {reportUser, getReportedUsers, unBlockUser} = require("./controller/ReportUserHander");
const getUserSessions = require("./controller/userSessionController");
const reportProblemHandler = require("./controller/ReportProblemHandler");
const reportContentHandler = require("./controller/ReportContentHandler");
const registrationHandler = require("./controller/RegistrationController");
app.use(cors({
     origin: ["http://localhost:5173", "https://shayriclub.vercel.app", "https://shayriclub-apdiw1d49-mohd-shadaans-projects.vercel.app", "http://localhost:3000", "http://localhost:5174", "http://16.192.173.158", "http://alfaz.live", "https://alfaz.live"], 
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"], 
    credentials: true,     
      allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(cookieParser());  

// rabbitMQ starter

const startMQ = async()=>{
     await mq(1)
     await mediaQueue(1)
     await mediaQueueConsumer(1)
      reciever(1);
    
}

   startMQ();


// starting rabbitMQ reciever





// Starting worker task queue

// workerStarter();

// app.use(status());
// const logger = winston.createLogger({
//   level: "info",
//   format: winston.format.json(),
//   transports: [new winston.transports.Console()],
// });
app.use("/api/signup", userRoute);
console.log("✅ Signup route registered at /signup"); //
app.use("/api/login",rateLimiter, userRoute2);
console.log("login route registered at /signup/login");

app.use("/streak", stayLoggedIn, streakRoute);
console.log("streak done")

app.post("/api/sher/Allama_Iqbal", async (req, res)=>{
  const body = req.body
  console.log("POST Body", body);
  if (
    !body ||
    !body.id||
    !bodytext  ){
    return res.status(400).json({msg: "All fields are req..."});
  }
  // {
  //   return res.status(201).json({msg: "created successfully..."});
  // }

 const result = await Shayri.create({
   id: body.id,
   tex: bodytext});

   console.log(result);
return res.status(201).json({msg:"User created success"});

});

app.use("/api/kalam", stayLoggedIn, kalamRoute);
console.log("Kalam route hit");



mongoose.connect("mongodb+srv://CloudUser:Developer7310@cluster0.p095vnk.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0")
  .then(() => 
    {console.log("✅ MongoDB Connected");
      changeStreamListener(1);
    })
  .catch(err => console.error("❌ Connection error:", err));

// Creating Schema
const ShayriSchema = new mongoose.Schema({
    name: String,
    id: Number,
  text:  String
     
},{timestamps: true}
)

// Creating Model

const Shayri = mongoose.model('shayri', ShayriSchema);



// const Kalam = mongoose.model('Kalam', KalamSchema);


app.get("/api/sher/Allama_Iqbal", async (req, res) =>{
  const allDbShayri = await Shayri.find({});
    return res.json(allDbShayri);
});

app.get("/api/UrKalam", async (req, res)=>{
  token = req.cookies.uid;
  console.log(req.cookies.uid);
  const user = getUser(token);
  req.user = user;
  const allDbKalam = await Kalam.find({createdBy: req.user._id}).populate("createdBy");
  
  return res.json(allDbKalam);
})

// const KalamSchema = new mongoose.Schema({
//     title: String,
//     content: String

// });



app.post("api/sher/Kalam",  async (req, res) =>{
  const body = req.body
  if(
    !body||
    !body.title||
    !body.content ){
      return res.status(404).json({
        msg: "All fields are required",
        success: true                        
      })

    }
    console.log(req.body);
  
});


// app.get("/shayri", (req, res)=>{
//     const html = `
//     <ul>
//     ${shayri.map((sher)=> `<li>${sher.line1}</li>`

//     </ul>
//     `;
//     res.send(html);
// });

app.get("/api/sher/Allama_Iqbal/:id", (req, res)=>{
    const id =  Number(req.params.id);
    const sher = Shayri.find((sher)=> sher.id === id);
    return res.json(sher);
})

app.get('/api/userId',stayLoggedIn, async(req, res)=>{

  const token = req.cookies.uid;
  req.user = getUser(token);

  const user = await redis.get(`user:${req.user._id}`)

  if(user){
    console.log("redis ran")
    console.log("see redis response", JSON.parse(user))
    return res.status(200).json(JSON.parse(user))
  }else{

    User.findOne({_id: req.user._id})
  .then(async(mongoRes)=>{

    console.log("mongo ran");
    
    console.log("see mongores", mongoRes)

   await redis.set(`user:${req.user._id}`, JSON.stringify(mongoRes))

     return res.json(mongoRes);


  }).catch((error)=>{
    console.log("Error while fetching user", error);
    return res.status(401).json(error);
  })

  }



  

 
})

app.get("/api/users", stayLoggedIn, async (req, res)=>{
  
  logger.log({
    level: "debug",
    message: JSON.stringify(req.params)
  })

  const userId = url.parse(req.url, true).query.userId
  const token = req.cookies.uid;
  const  user = getUser(token);
  req.user = user;

  const data = await redis.hgetall(`kalamInfo:${userId}`)
  console.log("see object length", Object.keys(data).length);

  
if(Object.keys(data).length === 0){

  console.log("Primary database ran==========================================================>");
  // const userId = req.body.userId;
  const userId = url.parse(req.url, true).query.userId
  const userDb = await User.find({_id: userId}, {name: 1, createdAt: 1, profilePic: 1, _id: 0, featuredVerse: 1, profileCover: 1});
  const profilePic = userDb[0].profilePic
  logger.log({
    level: "debug",
    message: userId
  })

  
  // const hello = userDb[0];
  // const hello = userDb[0].name;`
    const len = await Kalam.find({createdBy: userId});
    const leng = len.length
   
    //Total contributions made in nazm
    const nazm = await Kalam.find({createdBy: userId, type: "nazm"})
    const nazmLen = nazm.length;
    
    // Total contributions made in ghazal
    const ghazal = await Kalam.find({createdBy: userId, type: "ghazal"});
    const ghazalLen = ghazal.length;

    // Total contributions made in shayri
    const sherCollection = await Kalam.find({createdBy: userId, type: "sher"});
    const sherCollectionLen = sherCollection.length;


    const counter = await User.find({_id: userId}, {_id: 0, streak: 1})

    const netFollowers = await User.findOne({_id: userId},{followers: 1, _id: 0})

    const user = await redis.get(`user:${req.user._id}`)

    if(req.user._id === userId){

        await  redis.hset( `kalamInfo:${req.user._id}`,
    {
      "userKalamLength": leng, 
    "userNazmLength": nazmLen,
     "userGhazalLength": ghazalLen,
      "userSherLength": sherCollectionLen,
       "userFollowers": netFollowers,
       "userInfo": user,
       "profilePic": profilePic,
       "spotlightVerse": userDb.featuredVerse,
       "profileCover": userDb[0].profileCover
      });

  

    }


  
  return res.json({
    userDb,
    leng,
    nazmLen,
    ghazalLen,
    sherCollectionLen,
    counter,
    netFollowers
    

  });}else{
    
      console.log("redis ran===================================================================>");
    console.log("data", data)
    console.log(Object.keys(data).length)
    

    return res.status(200).json(data)

  }

})

// app.get("/kalam", (req, res)=>{

// })


app.get("/api/streak", async (req, res)=>{


  const token = req.cookies.uid;

  const user = getUser(token);

  req.user = user;


  const userStreak = await User.find({_id: req.user._id})

  return res.json(userStreak)


})

// app.get("/api/username", async (req, res)=>{
    
//   console.log(req.body)
//  const ulo = await User.find({}, {_id: 0, name: 1})

//  return res.json(ulo)
// })
app.post("/api/username", handleSearch)


app.post("/api/community", stayLoggedIn, handleCommunity)




app.get("/api/communityDisp", async (req, res)=>{


  const comms = await Community.find();
  // const comms2 = await Community.find({}, {name: 0, category: 1, bio: 1, createdAt: 1} )

  return res.json(comms)

})

app.post("/api/community/search", async (req, res)=>{

  const need = req.body.need

  const communityFound = await Community.find({name: need});

  
  const token = req.cookies.uid;
  req.user = getUser(token)
  const userId = await User.find({"_id": req.user._id}, {_id: 1});

  return res.json({
    
    communityFound,
    userId
  });
})

app.post("/api/community/search2", async (req, res)=>{

  const token = req.cookies.uid;
   req.user = getUser(token);

   const userId = await User.find({_id: req.user._id}, {_id: 1})

   return res.json(userId);
  
})

app.get("/api/community/Chat", async(req, res)=>{
  const community = req.query.community;

  // console.log(community)

 const result = await Community.find({name: community}, {messages: 1, _id: 0})

//  const result2 = result



 res.json(result)
})

app.get('/api/social', async(req, res)=>{

  console.log('infinite scroll route hit')
  // logger.info("Request received", { path: req.path, method: req.method });
  // devLogger.log({
  //   level: "info",
  //   message: req.url
  // })
  logger.log({
    level: "debug",
    message: req.url
})
  

   const page = url.parse(req.url, true).query.page;
  const limit = url.parse(req.url, true).query.limit;
const searchType = url.parse(req.url, true).query.searchType;

  const token = req.cookies.uid;
  req.user = getUser(token);

  console.log("see url",req.url);
 const userId = await User.find({_id: req.user._id});
 console.log("userId", userId);

 // Finding Following
const following = await User.find({followers:{follower: req.user._id}}, {_id: 1});

//extracting following ids
const newFollow=[];
if (following){

  following.forEach((item)=>{
    newFollow.push(item._id);
  })

}
console.log("Following", following)
 const netKalams = await Kalam.find();
  const totalLength = netKalams.length;

  const likedKalams = await  Kalam.find({likedBy: req.user._id}, {_id: 1})
  // console.log("check lk", likedKalams)

  console.log("vvv",following.values)

  //Finding reported kalams
 const reported_kalams = await ReportedKalam.find({user: req.user._id});
 const reported_kalamsId=[];

 reported_kalams.forEach((item)=>{
  reported_kalamsId.push(item.kalams);
 })

 //Finding Not interested kalams
 const not_interestedKalams = await NotInterestedKalam.find({user:req.user._id});
 const not_interestedKalams_Id = [];

not_interestedKalams.forEach((item)=>{
  not_interestedKalams_Id.push(item.kalams._id);
})

const merged = reported_kalamsId.concat(not_interestedKalams_Id);

console.log('.............................................................................................................', reported_kalamsId)

if(!following){
  
  const feed_excluding_followers = Kalams.find({_id:{$nin:merged}}, {title:1, content:1, name:1, createdAt:1, _id:1, customStyles:1, kalamAudio: 1}).skip(page*limit-limit).limit(limit);

  
  return res.json({
    
    feed_excluding_followers,
    userId,
    totalLength,
    likedKalams
    

  })


}else{

  // const userFeed = await Kalams.find({createdBy:{$inc:following}},{type:1, content:1, name:1, createdAt:1, _id:1, customStyles:1}).skip(page*limit-limit).limit(limit);
  // if(userFeed.length === 0){

  //    const feed_excluding_followers = Kalams.find({}, {title:1, content:1, name:1, createdAt:1, _id:1, customStyles:1}).skip(page*limit-limit).limit(limit);

     if(searchType === "feed_search"){

  const allKalamsName = await Kalam.find({createdBy:{$in: newFollow},_id:{$nin:merged}}, {type: 1, content: 1, name: 1, createdAt: 1, _id:1, customStyles: 1, createdBy: 1, kalamAudio: 1}).populate("createdBy").skip(page*limit - limit).limit(limit);
  console.log("see feed_search kalams---------------------------------------------------------------------------------------", allKalamsName);
  
  return res.json({
    
    allKalamsName,
    userId,
    totalLength,
    likedKalams
    

  })
   
}else if(searchType === "all_kalams"){

  const allKalamsName = await Kalam.find({createdBy:{$nin: newFollow},_id:{$nin:merged}}, {type: 1, content: 1, name: 1, createdAt: 1, _id:1, customStyles: 1, createdBy: 1, kalamAudio: 1}).populate("createdBy").skip(page*limit - limit).limit(limit);
  console.log('hey', allKalamsName)
   
  return res.json({
    
    allKalamsName,
    userId,
    totalLength,
    likedKalams
    

  })
   
}

  }
})

  // const allKalam = await Kalam.find({}, {title: 1, content: 1, _id: 0})

 
  

  



 
 





// app.get('/api/kalam/comment', async (req, res)=>{

//   const id = url.parse(req.url, true).query.kalamId
//   console.log("kalamd_id", id)

//   const token = req.cookies.uid;
//   req.user = getUser(token);

//   const userKalam = await Kalam.find({_id: id}, {comments: 1, _id: 0}).populate("comments.commentBy")
//   const mId = await User.find({_id: req.user._id})
 

//   return res.json({

//     userKalam,
//     mId
    
//   });
// })

app.get('/api/comment', fetchUserComments)



app.post('/api/kalam/comm', commentController )


// app.post('/upload', upload.single('image'), cloudfareUploader, handleUserProfile)
app.post('/api/upload', upload.single('profilePic'), mediaHandler)
app.post('/api/upload/ProfileCover', upload.single('profileCover'), mediaHandler);
app.post('/api/upload/albumBgCover', upload.single('albumBgCover'), mediaHandler);
app.post('/api/albumcoverncreation', upload.single('albumcover&creation'), mediaHandler);


  
  // console.log("req.file",req.file);
  //     return res.json(req.file.path);


app.use("/uploads", express.static(path.join(__dirname, "uploads")))


// app.get("/api/community/profile")

app.post("/api/album", albumController)

app.get('/api/displayAlbums', async (req, res)=>{

const token = req.cookies.uid;
req.user = getUser(token);

const list = await Album.find({createdBy: req.user._id})

return res.json(list)

})

app.get('/api/albumKalams', async (req, res)=>{

 const albumId =  url.parse(req.url, true).query.albumId
 console.log("_id", albumId)
 const token = req.cookies.uid;
 req.user = getUser(token);
//  const albumKalams = await Album.find({_id: albumId});

 const albumKalams = await Album.find({_id: albumId}).populate('kalamCollection.kalam')
 const kalamList = await Kalam.find({createdBy: req.user._id});

 console.log("array checking", albumKalams)
 const length = albumKalams[0].kalamCollection.length;

 console.log("length", length);

 return res.json({albumKalams, length, kalamList});





//   Album.find({_id:albumId}).populate('kalamCollection.kalam')

//   .then((data)=>{
//      console.log("dataaa", data)

//      return res.json(data)
//   })


  





})


app.post('/api/selection', async (req, res)=>{

  // console.log(req.body.list[0]);

  const selectedKalams = req.body.list;

  console.log("selectedKalams", selectedKalams)

 

  const objectValues = Object.values(selectedKalams)

  

  const length = objectValues.length;

  console.log("objectValues", objectValues);


// const allValues =  Object.values(selectedKalams);
// console.log("all values",allValues);




// const allValues  = Object.values(selectedKalams);

const albumId = url.parse(req.url, true).query.albumId;

 

 for(i=0; i<length; i++){

Album.updateOne({_id: albumId}, {$push:{kalamCollection:{kalam: objectValues[i]}}})

 .then((result)=>{
  
  console.log("Succesfully updated", result);
 })

 .catch((error)=>{

  console.log("error while updating the mongo field", error)
 })
 }


 Album.find({_id: albumId})

 .then((afterUpdating)=>{
console.log("Album with updated kalams")

  return res.json(afterUpdating);
 })
  
 .catch((error)=>{
  console.log("error while finding the updated kalam album", error)
  return res.json(error);
 })


})



const uploadMiddleware = upload.fields([{name: "kalamBg", maxCount: 1},{name: "kalamAudio", maxCount: 1} ])
  


app.post('/upload/kalamAudio', uploadMiddleware, clearVoice, audioWave, cloudinaryAudio)



app.post('/api/testing', uploadMiddleware, mediaHandler)
  // console.log("dekh",req.file.originalname)
  // console.log("reqbody", req.body.type);
  // res.json("hello from buckend")


  // console.log("req.body",req.body)
  // console.log("req.file", req.file)


  // res.json("Response from backend multer ha ha ha")


// const child = spawn('ffmpeg', ['-i', "./uploads/profilePics/video-68ff816b785eb33c34d4d91f.wav", "-filter:a", "arnndn=model=./voiceModel/bd.rnnn", "-codec:a", "pcm_s24le", "./uploads/kalamAudio/output.wav"])

// child.stdout.on('data', (data)=>{

//     console.log("data", data);
// })

// child.stderr.on('data', (data)=>{

//     console.log("stderr", data.toString());
// })


// child.on('error', (error)=>{

//     console.log("There's an error pls look onto it", error)
// })

app.get('/api/kalam/player',(req, res)=>{

  const albumId = url.parse(req.url, true).query.albumId;

  Album.findOne({_id: "69a5d8f556d3fad3bbed6b02"}).populate("kalamCollection.kalam")

  .then((result)=>{
 
    res.json(result);
    return
  })
})

app.post   ('/api/album/status', (req, res)=>{

  const albumId = url.parse(req.url, true).query.albumId;

  Album.updateOne({_id: albumId},{$bit:{isLive: {xor: 1}}})

  .then(()=>{

    console.log("Kalam published successfully")

    res.json("Kalam Published successfully")
    return;
  })

  .catch((error)=>{
    console.log("error while uploading to mongoDB", error)
  })
})


app.get('/api/albumsLive', (req, res)=>{

  console.log("req.query", req.query)

  const {limit, page, query} = url.parse(req.url, true).query;

  // const query2 = `'${limit}'`
  // const lastIndex = query2.length;
  // if(query2.at(0)=="\"" || query.charAt(lastIndex-1)=="\""){
  //   const cleanedQuery = 
  // }
  const userId = url.parse(req.url, true).query.userId
  

  if(query === 'all' || query === '"all"'){

    console.log("Hey all")

    // console.log("req.body", req.body.category)
    Album.find({isLive: 1}).skip(page*limit - limit).limit(limit)

    .then((allAlbums)=>{

      res.json(allAlbums)


    })
    .catch((error)=>{

      console.log("error finding all live albums", error)

      return res.json(error)
    })
  }else if(query === "romantic"){
    Album.find({isLive: 1, category: "romantic"}).skip(page*limit - limit).limit(limit)

      .then((romanticAlbums)=>{

        return res.json(romanticAlbums)
      }).catch((error)=>{
        console.log("Error while finding Romantic albums", error)

        return res.json(error);
      })
    
  }else if(query === 'motivation'){

    Album.find({isLive: 1, category: "motivation"}).skip(page*limit - limit).limit(limit)
    .then((motivationAlbums)=>{

      return res.json(motivationAlbums);
    }).catch((error)=>{
      console.log("Error while searching motivation albums", error);
      return res.json(error);
    })
  
  }else if(query === 'most_liked'){
    console.log("See userId", userId)

    Album.find({isLive: 0, createdBy: userId}).skip(1*limit - limit).limit(limit)

    .then((albumFound)=>{

      console.log("See live albums live", albumFound)
      return res.status(201).json({
        success: true,
        albums: albumFound
      })
    }).catch((error)=>{
      console.log("Error while querying albums", error);
      return res.status(501).json({
        success: false,
        message: error
      })
    })
  }
  else{
     Album.find({$text: {$search: query}}).skip(page*limit - limit).limit(limit)

    .then((albumsSearched)=>{

      return res.status(200).json(albumsSearched)
    }).catch((error)=>{
      logger.log({
        level: "error",
        message: error
      })
    })
  }

})

app.post('/api/upload/albumCover', upload.single('albumCover'), cloudfareUploader, albumCoverController)

app.get("/health", (req, res) => {

  console.log("request recieved fom esp32")
  res.status(200).json({
    ok: true,
    message: "Server is running"
  });
});

// User Data for global chat
app.get('/globalchat/userInfo', (req, res)=>{

  const token = req.cookies.uid;

  req.user = getUser(token);

  User.findOne({_id: req.user._id})

  .then((userInfo)=>{
    return res.json(userInfo)
  })
})

// app.get('/api/albumRomantic', (req, res)=>{

//   Album.find({category: 'romantic'})

//   .then((romanticResult)=>{

//     res.json(romanticResult);
//     return

//   }).catch((error)=>{

//     console.log("error while fetching romantic album", error);

//     return res.json(error)
//   })
// })
// app.get('/api/albumMotivation', (req, res)=>{

//   Album.find({category: 'motivation'})

//   .then((romanticResult)=>{

//     res.json(romanticResult);

//   }).catch((error)=>{

//     console.log("error while fetching romantic album", error);

//     return res.json(error)
//   })
// })
// app.get('/api/albumVision', (req, res)=>{

//   Album.find({category: 'vision'})

//   .then((romanticResult)=>{

//     res.json(romanticResult);

//   }).catch((error)=>{

//     console.log("error while fetching romantic album", error);

//     return res.json(error)
//   })
// })

app.post('/api/follow', handleFollow)

app.get('/api/getFollowers', getFollowers)

app.post('/api/unfollow', handleUnfollow)

app.get('/api/trackUser', tracker)


app.post('/api/searchUser',(req,res)=>{

  const query = req.body.query
  console.log("query",query)
  
  if(!query) return 
  const regex = new RegExp(`^${query}`, 'i')

  User.find({name:{$regex: regex}})
  .then((mongoResult)=>{
  
    
    console.log(mongoResult)
   return res.json(mongoResult)
    
  })
})

// export const jobQueue = [];

// messenger.send(message)

app.post('/api/FCMtoken',(req, res)=>{

  const fcmToken = req.body.fcmToken
  const token = req.cookies.uid;
  req.user = getUser(token);

  User.updateOne({_id: req.user._id}, {$addToSet:{FCMtoken: {token: fcmToken}}})
  .then((mongores)=>{
    console.log("token updated successfully", mongores);
    return res.status(201).json("token updated successfully")
  }).catch((error)=>{
    console.log("error while updating fcm token", error)
    return res.status(404).json("error");
  })
})

app.get('/api/notifictions', (req, res)=>{
  const userId = url.parse(req.url, true).query.uuid

  User.findOne({_id: userId}, {_id: 0, notifications: 1})
  .then((resultFound)=>{
    console.log("resultFound", resultFound);
    if(resultFound === null){
      return res.json("No notifications");
    }
    return res.status(201).json(resultFound);
  }).catch((error)=>{

    console.log("Error while searching for user notification")
   return res.json("Error while fetching user notification from backend")
  })
})

app.get('/api/logout', stayLoggedIn, handleUserLogout)

app.get('/api/offlineNotifications', offlineNotificationHandler)

app.post('/api/customKalam', (req, res)=>{
  console.log("req.body", req.body)

  const { title,
      content,
      badgeBg,
      badgeBorder,
      autoMainColor,
      resolvedTitleColor,
      titleFs,
      resolvedTitleFamily,
      resolvedContentColor,
      contentFs,
      resolvedContentFamily,
      subColor,
      backdrop,
      resolvedTextColor,
      activeMoods,
      type,
      bgTab,
      customColor,
      selectedColor,
      bgOpacity,
      scrim} = req.body

      const token = req.cookies.uid;
      req.user = getUser(token)

  Kalam.create({
      name: title,
      content: content,
      createdBy: req.user._id,
      type: type,
      customStyles:{
      badgeBg,
      badgeBorder,
      autoMainColor,
      resolvedTitleColor,
      titleFs,
      resolvedTitleFamily,
      resolvedContentColor,
      contentFs,
      resolvedContentFamily,
      subColor,
      backdrop,
      resolvedTextColor,
      activeMoods,
      bgTab,
      customColor,
      selectedColor,
      bgOpacity,
      scrim
      
      }
  }).then((customKalam)=>{
    console.log("custom kalam created successfully", customKalam)

    return res.json(customKalam)
  }).catch ((error)=>{
    console.log("Error while creating custom kalam", error)

    return res.json(error)
  })


})

app.get('/api/customKalam',(req, res)=>{

  const token = req.cookies.uid;
  req.user = getUser(token);
  Kalam.find({createdBy: req.user._id},{customStyles: 1, _id: 1, name: 1, type: 1, content: 1}).sort({createdAt: -1})
  .then((customKalamFound)=>{
    console.log("customKalamFound", customKalamFound)
    return res.json(customKalamFound)
  }).catch((error)=>{
    console.log("error while finding custom kalams", error)
    return res.json("error", error)
  })
})

app.get('/api/isLiked', (req, res)=>{
  const kalamId = url.parse(req.url, true).query.kalamId;
  const token = req.cookies.uid;
  req.user = getUser(token);

  Kalam.find({likedBy: req.user._id}, {_id: 1})
  .then((likedKalams)=>{

    console.log("likedKalams", likedKalams)
    console.log("see values",likedKalams.values())
    for (const item of likedKalams){
      console.log("item",item._id)
    }

   return res.status(201).json(likedKalams)
  }).catch((error)=>{
    console.log("Failed fetching liked kalams", error)
    return res.status(501).json(error);
  })
  
})

app.get('/api/KalamOfTheWeek', stayLoggedIn, (req, res)=>{

  console.log("hit")

  Kotw.find().populate("Kalam")
  .then((Kotw_found)=>{
    
    return res.status(201).json(Kotw_found);
  }).catch((error)=>{
    console.log("Error while fetching Kalam of The Week", error)

    return res.status(501).json(error);
  })
  
})

app.get('/api/search/kalam', handleKalamSearch);

app.get('/api/search/album', handleAlbumSearch);

app.get('/redis/userId', async(req, res)=>{

  const token = req.cookies.uid;
  req.user = getUser(token);

  const id = await redis.get(req.user._id)
  return res.json(id)
  
})


app.get('/api/likedKalams',async(req, res)=>{

  const token = req.cookies.uid;
  req.user = getUser(token);

  const likedKalams = await redis.get(`likedKalams:${req.user._id}`);
  if(!likedKalams){

    Kalam.find({likedBy: req.user._id}, {_id: 1})
    .then(async(likedKalamsFound)=>{
    await  redis.set(`likedKalams:${req.user._id}`,  JSON.stringify(likedKalamsFound));
      return res.status(200).json(likedKalamsFound);
    }).catch((error)=>{
      logger.log({
        level: "debug",
        message: error
      })
    })

  }else{

    return res.status(200).json(likedKalams)

  }
  
})

app.get('/api/user', async(req, res)=>{
  //  const userId = url.parse(req.url, true).query.userId

  const token = req.cookies.uid;
  req.user = getUser(token);
  const user = await redis.get(`userId:${req.user._id}`)

  if(!user){
    User.findOne({_id: req.user._id})
    .then(async(userFound)=>{
      await redis.set(`userId:${req.user._id}`, JSON.stringify(userFound.toObject()))
      return res.status(200).json(userFound)
    }).catch((error)=>{
      logger.log({
        level: "debug",
        message: error
      })
    })
  }else{
    console.log("ssseee", JSON.parse(user))
    return res.status(200).json(JSON.parse(user));
  }

})

app.post('/api/verify_otp', otp_validator);
app.get('/api/resendOtp',resendOtp);

app.get('/api/savedKalams', savedKalams);
app.post('/api/savingKalam', savingKalam);

app.get('/api/kalam', (req, res)=>{

  console.log(req.url);
  
  const kalamId = url.parse(req.url, true).query.kalamId;
  const token = req.cookies.uid;
  req.user = getUser(token);

  Kalam.findOne({_id: kalamId})
  .then((kalamFound)=>{
  return res.status(201).json(kalamFound)
  }).catch((error)=>{
  
    console.log("Error while querying specified kalam", error)
    return res.status(500).json(error)
  })
})

app.get('/api/featuredCurators', async(req, res)=>{

  Kalam.find({},{createdBy:1, _id:0})
  .then((creators)=>{
    console.log("creators", creators)

    let curatorsId = [];
    let curatorsId2 = [];

      creators.forEach((item)=>{

      curatorsId.push(item.createdBy.toString())

    })

    const creators2 = creators[0]; 
    console.log("r", creators2);
    
    const curators = new Set(curatorsId);

        console.log("curatorsId",curatorsId)
        console.log("curatorsSet",curators)

        const curatorsIdArray = Array.from(curators)
        console.log("see curatorsIdArray", curatorsIdArray)

        curatorsIdArray.forEach((item)=>{
          console.log("See Item", item)
          curatorsId2.push(new mongoose.Types.ObjectId(item))
        })
        console.log("see final Array", curatorsId2)

        User.find({_id: {$in: curatorsId2}}).limit(20)

        .then((authors)=>{
          return res.json(authors);
        }).catch((error)=>{
          console.log("Error while fetching authors", error);
          return res.json(error)
        })

  })
})

app.post('/api/notificationStatus', (req, res)=>{
  const {notificationId} = req.body;
  
  const token = req.cookies.uid;
  req.user = getUser(token);

  UserNotification.updateOne({_id: notificationId},{isSeen: true})
  .then((statusUpdated)=>{
    console.log("notification status updated successfully");
    return res.status(201).json({
      success: true,
      message: "Notification status updated successfully"
    })
  }).catch((error)=>{
    console.log("Error while updating notification status", error);
    return res.status(501).json({
      success: false,
      message: `Error while updating status of notification ${error}`
    })
  })
})

app.post('/api/addVerse', (req, res)=>{

  const token = req.cookies.uid;
  req.user = getUser(token);

  const verse = req.body.verse;

  User.updateOne({_id: req.user._id},{$set: {featuredVerse: verse}})
  .then((result)=>{
    console.log("verse added successfully", result)

    return res.status(201).json({
      success: true,
      message: "Verse added successfully"
    })
  }).catch((error)=>{
    console.log("Error while adding verse", error);

    return res.status(501).json({
      success: false,
      message: error
    })
  })
})

app.post('/api/deleteKalam', (req, res)=>{

    const kalamId = req.body.kalamId;

  console.log("See kalamId", kalamId)

  console.log("Deleting user kalam");
  Kalam.deleteOne({_id: kalamId})
  .then((result)=>{
    console.log("Kalam Deleted successfully");
    return res.status(201).json({
      success: true,
      message: "Kalam deleted successfully"
    })
  }).catch((error)=>{
    console.log("Error while deleting the requested kalam", error);
    return res.status(501).json({
      success: false,
      message: error
    })
  })
})

app.post('/api/deleteProflePic', handleProfilePicDeletion);
app.post('/api/deleteProfileCover', handleProfileCoverDeletion);
app.post('/api/userPost', userPostHandler);
app.get('/api/userPosts',stayLoggedIn, getUserPosts);
app.post('/api/likeAlbum', handleAlbumLike);
app.get('/api/featuredAlbum', featuredAlbum);
app.post('/api/GalleryCover', upload.single('albumCover'), mediaHandler);
app.get("/api/allTimeFavourite", AllTimeFavourite);
app.post('/api/allowNotifications', allowedNotificationsHandler);
app.post('/api/emailverification', handlePasswordReset);
app.post('/api/otpverification', verifyOtpForPasswordReset);
app.post('/api/newpassword', handleNewPassword);
app.post('/api/deleteUser', deleteUserAccount);

app.get('/api/user/id', getSpecifiedUser);
app.get('/api/userkalams', getUserKalams);

app.get('/api/tutorials', getTutorialInfo);
app.post('/api/updatetutorial', updateTutorial);

app.post('/api/reportkalam', reportKalam);
app.post('/api/notinterestedkalam', notInterestedKalam);

app.post('/api/likepost', PostLikeController);
app.get('/api/likedposts', userLikedPosts);

app.post('/api/reportpost', reportPost)
app.post('/api/notinterestedPost', notInterestedPost);

app.post('/api/deletealbumcover', albumCoverDelete);
app.post('/api/deletealbumbgcover', albumBgCoverDelete);

app.get('/api/userspecificpost',getSpecificPost)

app.get('/api/testratelimiter',rateLimiter,(req,res)=>{
  return res.json("rate limiter tested successfully");
})

app.get('/api/downloadreport', reportDownload);

app.post('/api/requestdata',exportHandler);

app.get('/api/exports',getUserExports)

app.post('/api/reportuser', reportUser);
app.get('/api/reportedusers', getReportedUsers);
app.post('/api/unblockuser', unBlockUser);
app.post('/api/editcomment', editComment);
app.get('/api/activesessions', getUserSessions);
app.post('/api/reportproblem', reportProblemHandler);
app.post('/api/reportcontent', reportContentHandler);
app.post('/api/registration', rateLimiter, registrationHandler);



// sendMail("shadaan.dev@gmail.com")
module.exports = server
