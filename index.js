// const express=require('express')
// const cors=require('cors')
// const mongoose  = require('mongoose')
// require('dotenv').config()
// const PORT=process.env.PORT
// const app=express()
// app.use(cors())
// app.listen(PORT,(req,res)=>{
//     console.log(`server is working http://localhost:${PORT}`)
// })
// const database=[{
//        "orderID":1111,
//        "orderLoc":"salem",
//        "orderStatus":"delivered",
//        "orderpay":"online",
//        "orderName":"selva",
//        "orderPrice":"100000",
//        "orderContact":"1234567890",
//        "orderDate":"10/12/2026",
//        "orderTime":"12.00",
//        "orderShippedDate":"11/12/2026",
//        "orderShippedTime":"12.00",
//        "orderLoc":"salem",
//        "orderTransitDate":"15/12/2026",
//        "orderTransitTime":"12.00",
//        "orderTransitLoc":"salem",
//        "orderProduct":" Apple iPhone",
//        "orderDeliveredDate":"15/12/2026",
//        "orderDeliveredTime":"12.00",
//        "orderProductImage":"",
//        "orderProductDetails":"mobile"
// },
// {
//        "orderID":1112,
//        "orderLoc":"chennai",
//        "orderStatus":"delivered",
//        "orderpay":"cod",
//        "orderName":"karthiga",
//        "orderPrice":"45000",
//        "orderContact":"9876543210",
//        "orderDate":"11/11/2026",
//        "orderTime":"09.00",
//        "orderShippedDate":"12/11/2026",
//        "orderShippedTime":"10.00",
//        "orderLoc":"chennai",
//        "orderTransitDate":"15/11/2026",
//        "orderTransitTime":"2.00",
//        "orderTransitLoc":"chennai",
//        "orderProduct":"laptop",
//        "orderDeliveredDate":"15/11/2026",
//        "orderDeliveredTime":"12.00",
//        "orderProductImage":"",
//        "orderProductDetails":"laptop"
// },
// {
//        "orderID":1113,
//        "orderLoc":"coimbatore",
//        "orderStatus":"on the way",
//        "orderpay":"online",
//        "orderName":"selva",
//        "orderPrice":"4000",
//        "orderContact":"5678912340",
//        "orderDate":"10/10/2026",
//        "orderTime":"1.00",
//        "orderShippedDate":"11/10/2026",
//        "orderShippedTime":"8.00",
//        "orderLoc":"coimbatore",
//        "orderTransitDate":"15/10/2026",
//        "orderTransitTime":"12.00",
//        "orderTransitLoc":"coimbatore",
//        "orderProduct":"airbuds",
//        "orderDeliveredDate":"15/10/2026",
//        "orderDeliveredTime":"12.00",
//        "orderProductImage":"",
//        "orderProductDetails":"airbuds"

// }
// ]
// app.get('/',(req,res)=>{
//     res.json(database)
// })
// app.use(express.json())
// app.post('/',(req,res)=>{
//     console.log(req.body)
// })

// mongoose.connect(process.env.MONGO_URI)
// .then(()=>console.log("MONGODB IS CONNECTED"))
// .catch(()=>console.log("MONGODB ERROR"))

// const userSchema= new mongoose.Schema({
//   stud_id:{
//     type:Number,
//     required:false,
//     unique:true
//   },
//   name:{type:String,default:'name'},
//   email:{type:String,lowercase:false},
//   pass:Number,
//   status:Boolean
// })



// const Item=mongoose.model("Item", userSchema)
// app.post('/add', async (req,res)=>{
//   console.log(req.body);
//   const user=await(Item.create(req.body));
// })
// app.get('/add/:id',async(req,res)=>{
//   const users=await Item.findOne({stud_id:req.params.id});
//   res.send(users)
// })

// const ProductSchema = new mongoose.Schema({
//   id: Number,
//   name: String,
//   price: Number,
//   desc: String
// });

// const Product = mongoose.model("Product", ProductSchema);

// // async/await & res.json() add pannirukom
// app.post('/addProduct', async (req, res) => {
//   try {
//     const post = await Product.create(req.body);
//     res.status(201).json(post);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// app.get('/addProduct', async (req, res) => {
//   try {
//     const products = await Product.find();
//     res.json(products);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });




const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// Product Routes
const ProductRoutes = require("./routes/ProductRoutes");
app.use("/api/products", ProductRoutes);

// Home Route
app.get("/", (req, res) => {
  res.send("E-Commerce Backend is Running!");
});

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected Successfully!"))
  .catch((error) => console.log("MongoDB Error:", error));

// Server
const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
