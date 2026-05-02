require("dotenv").config();

const connectToDB = require("./Srever/config/db");

connectToDB();

const app = require("./Srever/app");



app.listen(3000, () =>{
console.log("Server is running");

})