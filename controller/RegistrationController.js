const RegisteredUser = require("../models/Registration");
const { gen } = require("../send");

const registrationHandler =(req, res)=>{


    const {email,name} = req.body;

        if(!name || !email){
            return res.status(500).json({
                success: false,
                message: `Error while registering user: Email is required to register`
            })
        }

    RegisteredUser.create({
        registeredUser: email,
        userName: name
    })
    .then((response)=>{
        
        gen({
            jobType: "Confirming_registration",
            payload:{
                email: email
            }
        })
        return res.status(201).json({
            success: true,
            message: 'User registered successfully'
        })
    }).catch((error)=>{
        console.error("Error while registering user", error);

        return res.status(500).json({
            success: false,
            message: `Error while registering user: ${error}`
        })
    })
}


module.exports = registrationHandler;