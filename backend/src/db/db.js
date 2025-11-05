const mongoose=require('mongoose');


function connectDB(){
    mongoose.connect(process.env.MONGODB_URL)
    .then(()=>{
        const dbName = mongoose.connection.db.databaseName;
        console.log(`Connected to database: ${dbName}`);
    })
    .catch((err)=>{
        console.log("Database connection error:", err);
    })
}

module.exports=connectDB;