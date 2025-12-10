import express from "express"
import mongoose from "mongoose"
import jwt from "jsonwebtoken"
import { contentModel, linkModel, userModel } from "./db.js";
import bcrypt from "bcrypt"
import { JWT_SECRET } from "./config.js";
import { userMiddleware } from "./middleware.js";
import { random } from "./utils.js";
const app = express();
app.use(express.json())

app.post("/api/v1/signup",async (req, res)=>{
    // zod validation, hashing the pass 
    const username= req.body.username;
    const password= req.body.password;

    let userExist=false;
    try{
        const hashedPass= await bcrypt.hash(password, 5)
        await userModel.create({
            username: username,
            password: hashedPass
        })
    }

    catch(e){
        res.status(403).json({
            msg: "User already Exist"
        })
        userExist= true;

    }
    if(!userExist){
        res.json({
            msg: "Account has been created"
    })
    }
})

app.post("/api/v1/signin",async (req, res)=>{
    const username= req.body.username;
    const password= req.body.password;

    const user =await userModel.findOne({
        username
    })

    if(!user){
        return res.status(403).json({
            msg: "User not exist"
        })
    }
    if (!user.password) {
      return res.status(500).json({ msg: "User password missing in database" });
    }
    const matchPass= await bcrypt.compare(password, user.password);
    if(matchPass){
        const token = jwt.sign({
            id: user._id
        }, JWT_SECRET)
        res.json({
            token: token
        })
    }
    if(!matchPass){
        return res.status(403).json({
            msg: "invalid password"
        })
    }
})
app.post("/api/v1/content",userMiddleware,async (req, res)=>{
    const {title, link}= req.body

    await contentModel.create({
        title,
        link,
        tags: [],
        // @ts-ignore
        userId: req.userId
    })

    res.json({
        msg: "content added"
    })

})

app.get("/api/v1/content",userMiddleware,async (req, res)=>{
    // @ts-ignore
    const userId= req.userId
    const content = await contentModel.find({
        userId: userId
    }).populate("userId", "username")
    res.json({
        content
    })

})
app.delete("/api/v1/brain/content",userMiddleware,async (req, res)=>{
    const contentId = req.body.contentId;
    await contentModel.deleteOne({
        contentId,

        // @ts-ignore
        userId: req.userId
    })
    res.json({
        msg: "content deleted successfully"
    })

})
app.post("/api/v1/brain/share",userMiddleware, (req, res)=>{
    const share= req.body.share;
    if(share){
        linkModel.create({
            // @ts-ignore
            userId: req.userId,
            hash: random(10)
        })
    }
    else{
        linkModel.deleteOne({
             // @ts-ignore
            userId: req.userId
        })
    }
    res.json({
        msg: "Updated Share link"
    })
})
app.post("/api/v1/brain/:shareLink", (req, res)=>{

})

app.listen(3000)