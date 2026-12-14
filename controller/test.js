const url = require('url');
const express = require('express');
// const server = require('../backend');
const http = require('http');
let counter = 0;

const app = express();
const server = http.createServer(app);

const tester =(req, res)=>{
    let reqCounter = 0;
    const {token} = url.parse(req.url, true).query
    const tokenParsed = Number.parseInt(token)
    console.log("see tokenParsed", tokenParsed);
    if(tokenParsed===1){
        console.log("if ran");
        reqCounter = reqCounter +1;
        return res.json(reqCounter);
    }else{
        console.log("else ran");
        return res.json(reqCounter);
    }
}

app.get('/api/test',tester)

server.listen(9000,()=>{
    console.log("Tester listening")
})