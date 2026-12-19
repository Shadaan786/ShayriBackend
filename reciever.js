const amqp = require('amqp-connection-manager');
const sendMail = require('./service/mailer')
const { messenger } = require('./firebase');
const mqStarter = require('./send');
const User = require('./models/User');
const Kalam = require('./models/Kalam');
const UserNotification = require('./models/Notifications');
// const welcomeMail = require('./templates/welcomeMail.html');
const fs = require('fs');
const Handlebars = require('handlebars');
const Album = require('./models/Album');
const Post = require('./models/UserPost');
const Comment = require('./models/Comments');
const dataFetcher = require('./dataFetcher');
const reportWriter = require('./reportWriter');
const reportCompressor = require('./reportCompressor');
const { response } = require('express');
const archiver = require('./archiver');
const ExportData = require('./models/Exportdata');
const getMs = require('./utilities/dateToMs');
const UserSession = require('./models/UserSession');
const UaParser = require('ua-parser-js');
let queue2;

const reciever = async (makeSure) => {

  console.log("makeSure", makeSure)

  if (!makeSure) return


  // const connection = await amqp.connect(['amqps://ekvncpnr:y0NMR6YFWcGntP2bvWTAKtfCnFkq4fhE@fuji.lmq.cloudamqp.com/ekvncpnr2']);
  const connection = await amqp.connect(['amqps://ekvncpnr:bvCnAivIylVjBmx-yMaZMF2EMzWoYlfh@fuji.lmq.cloudamqp.com/ekvncpnr']);

  connection.on('connect',()=>{
    console.log("Consumer connected successfully to the queu");
  })

  connection.on("connectFailed", error => {
    console.log("error while connecting ", error)
  })

  const channel = await connection.createChannel();
  channel.on('connect',()=>{
    console.log("Channel connected successfully for consumer");
  })
  channel.on('error', error => {
    console.log("error while creating channel", error);
  })
  const queue = 'checking';
  channelWrapper = await connection.createChannel({
    json: true,
    setup: async (channel) => {
      queue2 = await channel.assertQueue(queue, {
        durable: true,
        arguments: {
          "x-queue-type": "quorum",
        }
      })
    }
  });
  console.log("Waiting for message ", queue);

  channel.consume(queue, (msg) => {

    const data_final = JSON.parse(msg.content.toString())


    channel.ack(msg)
    console.log("Message recieved,", data_final);

    if (data_final.job_type === "welcome_mail") {

      console.log("Welcome mail job ran");

      let source = fs.readFileSync('./templates/welcomeMail.html', 'utf8')
      let template = Handlebars.compile(source);

      let data = template({
        first_name: data_final.payload.name,
        username: data_final.payload.name,
        user_email: data_final.payload.email
      })

      console.log("See data", data);
      console.log("see email", data_final.payload.email);

      sendMail(data_final.payload.email, data)
        .then((mailResponse) => {
          console.log("Mail sent successfullt", mailResponse);
        }).catch((error) => {
          console.log("Error while sending welcome mail", error);
        })

    } else if (data_final.jobType === 'OTP_verification') {

      const source = fs.readFileSync('./templates/otpTemplate.html', 'utf-8');


      const template = Handlebars.compile(source);
      const data = {
        "first_name": data_final.payload.name,
        "otp_code": data_final.payload.otp,
        "expiry_minutes": "5",
        "user_email": data_final.payload.email,
        "company_address": "New Delhi, India",
        "current_year": "2026",
        "x_url": "https://x.com/AlfazHQ",
        "instagram_url": "will_be_available_soon"
      }

      const result = template(data);


      sendMail(data_final.payload.email, result)
        .then((mailResponse) => {
          console.log("OTP mail sent successfully", mailResponse)
        }).catch((error) => {
          console.log("error while sending OTP Mail", error)
        })


    } else if (data_final.jobType === 'notifying_user') {

      console.log("notifying user jobType matched")

      const message = {
        notification: {
          "title": data_final.payload.notification.title,
          "body": data_final.payload.notification.body
        },
        data: {
          score: '850',
          time: '2:45'
        },
        token: data_final.token
      }

      messenger.send(message)

        .then((notification_response) => {
          console.log("user notified successfiully", notification_response)
          User.findOne({ FCMtoken: data_final.token })
            .then((updateResPre) => {
              console.log("Update res PRE", updateResPre);
            })

          // User.updateOne({FCMtoken: data_final.token}, {$push:{notifications:{notificationType: "New Follower", notificationTitle: "You got a new follower", notificationBody: "A new user started following you"}}})

          UserNotification.create({
            notifiedUser: data_final.follower,
            notificationType: "New Follower",
            notificationTitle: "You got a new follower",
            notificationBody: "A new user started following you"
          })

            .then((updatedResult) => {
              console.log("Update_result", updatedResult)

              return

            }).catch((error) => {
              console.log("Error while updating user", error)
              return
            })


        }).catch((error => {
          console.log("Error while notifying user", error)
        }))



    } else if (data_final.jobType === "offline_user_notification") {

      // User.findByIdAndUpdate(data_final.payload.toNotify,{$addToSet:{notifications:{notificationType: "Follow_notification", notificationTitle: data_final.payload.notificationTitle, notificationBody: data_final.payload.notificationBody, toNavigate: `/Profile?=${data_final.payload.follower}`}}})
      UserNotification.create({
        notifiedUser: data_final.payload.toNotify,
        notificationType: "Follow_notification",
        notificationTitle: data_final.payload.notificationTitle,
        notificationBody: data_final.payload.notificationBody,
        toNavigate: `/Profile?=${data_final.payload.follower}`
      })

        .then((offlineNotificationResult) => {
          console.log("Offline user notified successfully", offlineNotificationResult)
        }).catch((error) => {
          console.log("Error whilie notifying offline user", error)
        })

    } else if (data_final.jobType === "kalamLike_notification") {
      const check = (async () => {

        const likedKalam = await Kalam.findOne({ _id: data_final.payload.kalamId })
        const createdBy = (likedKalam.createdBy).toString()
        const likedBy = await User.findOne({ _id: data_final.payload.likedBy })
        const likerName = likedBy.name;
        console.log("likerName", likerName)

        // Fetching FCM token 
        try {
          console.log("createdBy", createdBy)
          const user = await User.findOne({ _id: createdBy });
          const FCMtoken = user.FCMtoken;
          console.log("token length", FCMtoken.length);
          if (FCMtoken.length !== 0) {
            //notifying user if user is loggedIn

            console.log("forEach is running")

            FCMtoken.forEach((token) => {

              const message = {
                notification: {
                  "title": `New like to your kalam`,
                  "body": `${likerName} has liked your kalam`
                },
                data: {
                  score: '850',
                  time: '2:45'
                },
                token: token.token
              }

              messenger.send(message)
                .then((data) => {
                  console.log("User notified successfully", data);
                }).catch((error) => {
                  console.log("Eror while notifying user", error)
                })


            })


            try {


              // const userNotified =  await User.updateOne({_id: createdBy},{$push:{notifications:{notificationType:"kalam liked",notificationTitle:"You got a like on your comment", notificationBody: `${likerName} liked your kalam`}}})

              const notifyingUser = await UserNotification.create({
                notifiedUser: createdBy,
                notificationType: "kalam liked",
                notificationTitle: "You got a like on your comment",
                notificationBody: `${likerName} liked your kalam`,
                toNavigate: `/profile?userId=${likedBy._id}`
              })
              console.log("User notification stored successfully in MonogDb1", userNotified)

            } catch (error) {
              console.log("Error while storing user notification in MongoDB1", error);

            }

          } else {

            // try{ const userNotified =  await User.updateOne({_id: createdBy},{$push:{notifications:{notificationType:"kalam liked",notificationTitle:"You got a like on your comment", notificationBody: `${likerName} liked your kalam`}}})

            try {
              const notifyingUser = await UserNotification.create({
                notifiedUser: createdBy,
                notificationType: "kalam liked",
                notificationTitle: "You got a like on your comment",
                notificationBody: `${likerName} liked your kalam`
              })
              console.log("User notification stored successfully in MongoDb2", userNotified)
            } catch (error) {
              console.log("Error while storing user notification in MongoDB2", error)
            }

          }
        } catch (error) {
          console.log("Error fetching the owner of liked Kalam", error)
        }
      })
      check()
    } else if (data_final.jobType === "kalamUpload_notification") {
      const kalamUploadBy = data_final.payload.uploadBy;
      User.findOne({ _id: kalamUploadBy }).populate("followers.follower")
        .then((kalamUploader) => {
          console.log("kalamUploader", kalamUploader)
          const followers = kalamUploader.followers
          const kalamUploaderName = kalamUploader.name;
          const uploadedKalamName = data_final.payload.kalam_details.name

          if (followers.length === 0) {
            return
          } else {

            followers.forEach((follower) => {
              const tokens = follower.follower.FCMtoken
              console.log("see token length", tokens.length)
              if (tokens.length === 0) {
                // User.updateOne({_id:follower.follower._id},{$push:{notifications:{notificationType: "User upload notification", notificationTitle: "New Kalam", notificationBody:`${kalamUploaderName} uploaded a new kalam ${uploadedKalamName}`, toNavigate: `/userKalams?kalamId=${data_final.payload.kalam_details._id}`}}})

                UserNotification.create({
                  notifiedUser: follower.follower._id,
                  notificationType: "User upload notification",
                  notificationTitle: "New Kalam",
                  notificationBody: `${kalamUploaderName} uploaded a new kalam ${uploadedKalamName}`,
                  toNavigate: `/userKalams?kalamId=${data_final.payload.kalam_details._id}`
                })
                  .then((notificationsStored) => {
                    console.log("Notifications stored in Database")
                  }).catch((error) => {
                    console.log("Error in storing kalam upload notification in Database", error)
                  })
              } else {
                tokens.forEach((token) => {
                  const message = {
                    notification: {
                      "title": "New Kalam",
                      "body": `${kalamUploaderName} uploaded a new kalam ${uploadedKalamName}`
                    },
                    data: {
                      score: '850',
                      time: '2:45'
                    },
                    token: token.token
                  }

                  console.log("token:", token.token)
                  console.log("message", message)

                  messenger.send(message)
                    .then((sent) => {
                      console.log(`Kalam upload notification sent to ${followers.name} `)
                      // User.updateOne({_id: follower.follower._id},{$push:{notifications:{notificationType: "User upload notification", notificationTitle:"New Kalam", notificationBody: `${kalamUploaderName} uploaded a new kalam ${uploadedKalamName}`, toNavigate: `/userKalams?kalamId=${data_final.payload.kalam_details._id}`}}})
                      UserNotification.create({
                        notifiedUser: follower.follower._id,
                        notificationType: "User upload notification",
                        notificationTitle: "New Kalam",
                        notificationBody: `${kalamUploaderName} uploaded a new kalam ${uploadedKalamName}`,
                        toNavigate: `/userKalams?kalamId=${data_final.payload.kalam_details._id}`
                      })
                        .then((done) => {
                          console.log("user notification stored in database too in case of token")
                        }).catch((error) => {
                          console.log("Error while storing user notification in database in case of token")
                        })
                    }).catch((error) => {
                      console.log("Error while sending kalam upload notification to followers", error);
                    })
                })
              }
            })

          }

        })

    } else if (data_final.jobType === "password_reset") {

      sendMail(data_final.payload.email, `Here's your secret key to reset your password ${data_final.payload.otp}, if you haven't requested it contact us`)
        .then((mailSent) => {
          console.log("Mail to reset password sent successfully", mailSent);
        }).catch((error) => {
          console.log("Error while sending password reset mail to user", error);
        })
    } else if (data_final.jobType === "kalamComment_Notification") {

      console.log("kalam comment jobType ran");
      const check = async () => {

        const kalam = await Kalam.findOne({ _id: data_final.payload.kalamId }).populate("createdBy");
        const kalamOwner = kalam.createdBy;
        const commentorId = data_final.payload.commentBy;
        const commentor_data = await User.findOne({ _id: commentorId });


        const tokens = kalamOwner.FCMtoken;

        //If user is logged out from all the devices
        if (tokens.length === 0) {
          await UserNotification.create({ notificationType: "kalamComment_notification", notificationTitle: `New comment on your kalam ${kalam.name}`, notificationBody: `${commentor_data.name} commented on ${kalam.name}` });
          console.log("Offline user notified successfully for commenting on kalam");
        } else {

          tokens.forEach((token) => {

            const message = {
              notification: {
                "title": `New comment on your kalam ${kalam.name}`,
                "body": `${commentor_data.name} commented on ${kalam.name}`
              },
              data: {
                score: '850',
                time: '2:45'
              },
              token: token.token
            }

            console.log("token:", token.token)
            console.log("message", message)

            messenger.send(message)
              .then((sent) => {
                console.log(`kalam comment notification sent to ${kalamOwner.name} `)
                // User.updateOne({_id: follower.follower._id},{$push:{notifications:{notificationType: "User upload notification", notificationTitle:"New Kalam", notificationBody: `${kalamUploaderName} uploaded a new kalam ${uploadedKalamName}`, toNavigate: `/userKalams?kalamId=${data_final.payload.kalam_details._id}`}}})
                UserNotification.create({
                  notifiedUser: kalamOwner._id,
                  notificationType: "Kalam comment notification",
                  notificationTitle: "Comment on kalam",
                  notificationBody: `${commentor_data.name} commented on ${kalam.name}`,
                  toNavigate: `/comment?kalamId=${data_final.payload.kalamId}`
                })
                  .then((done) => {
                    console.log("user notification stored in database too in case of token")
                  }).catch((error) => {
                    console.log("Error while storing user notification in database in case of token")
                  })
              }).catch((error) => {
                console.log("Error while sending kalam comment notification", error);
              })


          })
        }
      }
      check()



    } else if (data_final.jobType === 'export_data_creation') {

      const generatingUserReport = async () => {

        // Getting personalized user info


        // Getting user kalams data

        // Getting user albums data

        // Getting user posts

        // Getting user's comments

        // Getting followers
        // const followers = await

      console.log("see dir", data_final.payload.directory)

        try {
          await reportWriter("userData", data_final.payload.userId, data_final.payload.directory);
          try {
            await reportWriter('kalamData', data_final.payload.userId,data_final.payload.directory );
            try {
              await reportWriter("albumData", data_final.payload.userId, data_final.payload.directory);
              try {
                await reportWriter("postData", data_final.payload.userId, data_final.payload.directory);
                try {
                  await reportWriter("commentData", data_final.payload.userId, data_final.payload.directory);
                  try {
                    await reportWriter("followingData", data_final.payload.userId, data_final.payload.directory);
                    try {
                      await reportWriter("likedKalamsData", data_final.payload.userId, data_final.payload.directory);
                      try {
                        await archiver(data_final.payload.directory);

                        // updating status in mongo db

                        try{
                          console.log("See report name from mongodb",data_final.payload.directory);
                          const weekInMs = getMs(7);
                          const expiry = Date.now() + weekInMs;
                          // const expiry = Date.now() + (300*1000);
                           await ExportData.updateOne({_id:data_final.payload.exportId},{$set:{status:"Generated",reportName:data_final.payload.directory,expiresAt:new Date(expiry)}});
                           console.log("Data report status updated successfully in mongo db");
                        }catch(error){
                          throw new Error(`Error while updating data report status in mongodb`,error);
                        }
                       
                        // try{
                        // //  await reportCompressor(data_final.payload.directory);
                        // }catch(error){
                        //   throw new Error("Error while compressing user data report", error);
                        // }

                      } catch (error) {
                          throw new Error(`Error while archiving ${error}`);
                      }

                    } catch (error) {
                      throw new Error(error);
                    }

                  } catch (error) {
                    throw new Error(error);
                  }

                } catch (error) {
                  throw new Error(error)
                }

              } catch (error) {
                throw new Error(error);
              }

            } catch (error) {
              throw new Error(error);
            }

          } catch (error) {
            throw new Error(error);
          }
        } catch (error) {
          throw new Error(error);

        }



      }
      generatingUserReport();
    } else if (data_final.jobType === 'userSessionStoring'){

        const check =async()=>{ 

           const parsedInfo = new UaParser(data_final.payload.userAgent);      

        try { 
           const sessionStored = await UserSession.create({
                    user: data_final.payload.userId,
                    deviceType: parsedInfo.getDevice().type,
                    deviceBrand: parsedInfo.getDevice().vendor,
                    os: parsedInfo.getOS().name,
                    browser: parsedInfo.getBrowser().name
                })
              }catch(error){
                console.log("Error while storing user session", error)
              }

              }
              check();
    }else if(data_final.jobType === 'Confirming_registration'){

   const check =async()=>{ 
      let source = fs.readFileSync('./templates/registrationTemplate.html', 'utf-8');
      let template  = Handlebars.compile(source);

      let data = template({
        email: data_final.payload.email
      })

     const see = await sendMail(data_final.payload.email, data)
    //   .then((response)=>{
    //     console.log("Mail sent successfully,", response);
    //   }).catch((error)=>{
    //     console.log("Error while sending mail", error);
    //   }
    // )

    console.log("see", see);
  
  }
  check();
    }

  }, {
    noAck: false
  });
}

reciever();

module.exports = reciever;
