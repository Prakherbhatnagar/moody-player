const express=require('express');
const multer=require('multer');
const uploadFile = require('../service/storage.service');
const songModel=require("../models/song.model");
const router=express.Router();


const upload=multer({storage:multer.memoryStorage()});

router.post('/songs',upload.single("audio"),async(req,res)=>{
    console.log(req.body);
    console.log(req.file);
    const fileData=await uploadFile(req.file);
    console.log(fileData);
    const song=await songModel.create({
        title:req.body.title,
        artist:req.body.artist,
        audio:fileData.url,
        mood:req.body.mood,
    })
    res.status(201).json({
        message:"Song created sucessfuly",
        song: song
    });
    
    
})

router.get('/songs', async(req,res)=>{
    const {mood}=req.query;
    const songs=await songModel.find({
        mood:mood,
    })

    // Transform songs to match frontend format (audio -> url)
    const transformedSongs = songs.map(song => ({
        id: song._id,
        title: song.title,
        artist: song.artist,
        url: song.audio, // Map audio to url for frontend
        mood: song.mood
    }))

    res.status(200).json(transformedSongs) // Return array directly as frontend expects
})







module.exports=router;