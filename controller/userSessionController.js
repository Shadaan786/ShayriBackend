const UAParser = require('ua-parser-js');
const { getUser } = require('../service/auth');
const UserSession = require('../models/UserSession');
const { response } = require('express');

// const userSessions=()=>{

//     const ua = `Mozilla/5.0 (Linux; Android 10; STK-LX1 Build/HONORSTK-LX1; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/110.0.5481.153 Mobile Safari/537.36 musical_ly_2022803040 JsSdk/1.0 NetType/WIFI Channel/huaweiadsglobal_int AppName/musical_ly app_version/28.3.4 ByteLocale/en ByteFullLocale/en Region/IQ Spark/1.2.7-alpha.8 AppVersion/28.3.4 PIA/1.5.11 BytedanceWebview/d8a21c6`;
//     const parser = new UAParser(ua)
//     console.log("parser", parser.getDevice().type);

// }

// userSessions();

const getUserSessions=(req,res)=>{
    req.user = getUser(req.cookies.uid);

    UserSession.find({user:req.user._id})
    .then((response)=>{
        return res.status(200).json({
            success: true,
            content: response
        })
    }).catch((error)=>{
        console.log('Error while getting user login sessions from database',error);
        return res.status(500).json({
            success: false,
            error: error
        })
    })
}


module.exports = getUserSessions