// const {mediaQueue} = require('../mediaQueue');
const {mediaData} = require('../mediaQueue');
const {getUser} = require('../service/auth');

const mediaHandler=(req, res)=>{
    
    const files = req.files;
    const mediaType = req.files
    const audioFileName = req.files?.kalamAudio?.[0].filename;
    const imageFileName = req.files?.kalamBg?.[0].filename;
    const audioPath = req.files?.kalamAudio?.[0].path;
    const imagePath = req.files?.kalamBg?.[0].path;
    const kalamId = req.body
    const profilelPic_path = req.file?.path;
    const userId = req.body?.userId;
    const profileCoverPath = req.file?.path;
    // console.log("see files", req.files);
    // console.log("See req.body", req.body)
    
    console.log("see files /:mediaHandler.js 7:59", req.files?.kalamAudio?.[0].mimetype);

    const token = req.cookies.uid;
    req.user = getUser(token);

    //---------------------------------------------------------------------->
    // if(req.files.kalamAudio?.[0].mimetype === "audio/wav"){
    //     console.log("lmao")
    //     mediaData({
    //         fileType: "audio",
    //         payload:{
    //             fileName: audioFileName,
    //             filePath: audioPath
    //         },
    //     })
        
    // }else if(req.files.kalamBg?.[0].mimetype === "image/jpeg"){
    //     console.log("lmao2");
    //     mediaData({
    //         fileType: "image",
    //         payload:{
    //             fileName: imageFileName,
    //             filePath: imagePath
    //         },
    //     })
        
    // }

    // return res.json("hello done")


    // files.forEach(element => {
            
    //     if(element.mimetype===''){

    //     }
    // });

    //--------------------------------------------------------------->

    if (req.body.fileType === 'image&audio'){
        mediaData({
            fileType: "image&audio",
            payload:{
                kalamBgPath: imagePath,
                kalamAudioPath: audioPath,
                fileData: req.body,
                kalamAudioFileName: audioFileName,
                userId: req.user._id,
                kalamBg: true
            }
        })
    } else if(req.body.fileType === 'image'){

        console.log("only image ran");

        mediaData({
            fileType: 'image',
            payload:{
                kalamBgPath: imagePath,
                userId: req.user._id,
                fileData: req.body
            }
        })

    }else if(req.body.fileType === 'audio'){
        console.log("only audio ran");

        mediaData({
            fileType: 'audio',
            payload: {
                kalamAudioPath: audioPath,
                fileData: req.body,
                kalamAudioFileName: audioFileName,
                userId: req.user._id,
                kalamBg: false
            }
        })
    }else if(req.body.fileType === "profilePic"){

        console.log("Profile pic uplaoder controller ran");

        mediaData({
            fileType: 'profilePic',
            payload: {
                path: profilelPic_path,
                userId: req.user._id,

            }
        })
        
    }else if(req.body.fileType === 'profileCover'){

        mediaData({
            fileType: 'profileCover',
            payload:{
                path: profileCoverPath,
                userId: userId
            }
        })
    }else if(req.body.fileType === 'albumBg'){

        mediaData({
            fileType: 'albumBg',
            payload:{
                path: req.file.path,
                userId: userId,
                albumId: req.body.albumId
            }
        })

    }else if(req.body.fileType === 'albumCover'){

        mediaData({
            fileType: 'albumCover',
            payload:{
                path: req.file.path,
                userId: req.user._id,
                albumId: req.body.albumId
            }
        })
    }else if(req.body.fileType === 'albumCover&creation'){

        mediaData({
            fileType: 'albumCover&creation',
            payload:{
                path: req.file.path,
                userId: req.user._id,
                albumData: req.body.albumData
                
            }
        })
    }

    return res.json("done")
}

module.exports = mediaHandler