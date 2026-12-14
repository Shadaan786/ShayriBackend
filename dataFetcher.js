const { captureRejectionSymbol } = require("ws");
const Kalam = require("./models/Kalam");
const User = require("./models/User")
const Album = require('./models/Album');
const Post = require('./models/UserPost');
const Comment = require('./models/Comments');


const dataFetcher = async (segment, userId) => {

    return new Promise(function (resolve, reject) {

        if (segment === 'userData') {
                User.findOne({ _id: userId })
                .then((response)=>{
                    return resolve(response);
                }).catch((error)=>{
                    return reject(`Error while getting ${segment} data segment`)
                })
        } else if (segment === 'kalamData') {
                Kalam.find({ createdBy: userId })
                .then((response)=>{
                    return resolve(response);
                }).catch((error)=>{
                    return reject(`Error while getting ${segment} data segment`)
                })
        } else if (segment === 'albumData') {
            Album.find({ createdBy: userId })
            .then((response)=>{
                    return resolve(response);
                }).catch((error)=>{
                    return reject(`Error while getting ${segment} data segment`)
                })
        } else if (segment === 'postData') {
                Post.find({ postBy: userId })
                .then((response)=>{
                    return resolve(response);
                }).catch((error)=>{
                    return reject(`Error while getting ${segment} data segment`)
                })
        } else if (segment === 'commentData') {
                Comment.find({ commentBy: userId })
                .then((response)=>{
                    return resolve(response);
                }).catch((error)=>{
                    return reject(`Error while getting ${segment} data segment`)
                })
        } else if (segment === 'followingData') {
                User.find({ followers: { follower: userId } })
                .then((response)=>{
                    return resolve(response);
                }).catch((error)=>{
                    return reject(`Error while getting ${segment} data segment`)
                })
        } else if (segment === 'likedKalamsData') {
                Kalam.find({ likedBy: userId })
                .then((response)=>{
                    return resolve(response);
                }).catch((error)=>{
                    return reject(`Error while getting ${segment} data segment`)
                })
        }

    })



}


module.exports = dataFetcher;