const mongoose =require("mongoose");

const tokenBlacklistSchema = new mongoose.Schema({
    token :{
        type:String,
        required:[true,"Token is required to blacklist"],
        unique :[true,"Token is already blacklist"]
    },
  
},{
 timestamps : true   
})

tokenBlacklistSchema.index({createdAt : 1},{
    expireAfterSecound : 60*60*24*3     // 3 days
})


const tokenBlackListModel = mongoose.model("tokenBlackList",tokenBlacklistSchema)

module.exports = tokenBlackListModel;