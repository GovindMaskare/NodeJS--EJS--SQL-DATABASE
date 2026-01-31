const { faker } = require('@faker-js/faker');// faker ko require
const mysql=require('mysql2');//connection ko require
const express=require("express");
const app=express();
const path=require("path");
const methodOverride=require("method-override");
app.use(methodOverride("_method"));
app.use(express.urlencoded({extended:true}));

app.set("view engine","ejs");//template ejs use kr rahe hai
app.set("views",path.join(__dirname,"/views"));

const connection=mysql.createConnection({
    host:'localhost',
    user:'root',           //connection nodejs with sql
    database:'app',
    password:'Govind@123'
}) ;

//inserting new data
// let q="INSERT INTO user(id,username,email,password) VALUES ?";
// ?-> placeholder hai ye dynamically value replace karta hai  | abhi nahi hai isliye ? hai
// let users=[["123a","newusera","abac@gmail.com","aabc"],
//    ["123b","newuserb","abbc@gmail.com","abbc"]];//array of array

 let getRandomUser= () => {
  return [
     faker.string.uuid(),
     faker.internet.username(),
   faker.internet.email(),
     faker.internet.password(),
    
  ];
}
// let data=[];
// for(let i=1;i<=100;i++){
// data.push(getRandomUser());// 100 fake user ka data
// }



//Home Page
app.get("/",(req,res)=>{
    let q=`SELECT count(*) FROM user`;
    try{
connection.query(q,(err,result)=>{
    if(err) throw err;        //query run kiya
    let count=result[0]["count(*)"]
    res.render("home.ejs",{count});// automatic connection end ho jayega
});
}catch(err){
    console.log(err);
    console.log("ERROR FOUND");
}

});

//Show route
app.get("/user",(req,res)=>{
    let q=`SELECT * FROM user`;
     try{
   connection.query(q,(err,users)=>{
    if(err) throw err;        
    res.render("showuser.ejs",{users});
});
}catch(err){
    console.log(err);
    console.log("ERROR FOUND");
}
   
});

// Edit Route
app.get("/user/:id/edit",(req,res)=>{
    let {id}=req.params;
    let q=`SELECT * FROM user WHERE id='${id}'`;
     try{
   connection.query(q,(err,result)=>{
    if(err) throw err;     
    let user=result[0];   
    console.log(result);
    res.render("edit.ejs",{user});
});
}catch(err){
    console.log(err);
    console.log("ERROR FOUND");
}

});

//update route
app.patch("/user/:id/",(req,res)=>{
    let {id}=req.params;
    let{password:formPass,username:newUsername}=req.body;
    let q=`SELECT * FROM user WHERE id='${id}'`;
     try{
   connection.query(q,(err,result)=>{
    if(err) throw err; 
    let user=result[0]; 
    if(formPass!=user.password){
        res.send("Wrong  Password! Enter Again");
    }  else{
        let q2=`UPDATE user SET username='${newUsername}' WHERE id='${id}'` ;
        connection.query(q2,(err,result)=>{
            if(err)throw err;
           res.redirect("/user");

        }) 
    }
  
   
});
}catch(err){
    console.log(err);
    console.log("ERROR FOUND");
}
})

//new user form
app.get("/user/new", (req, res) => {
  res.render("new.ejs");
});

app.post("/user", (req, res) => {
  let { username, email, password } = req.body;
  let id = faker.string.uuid();

  let q = `
    INSERT INTO user (id, username, email, password)
    VALUES (?, ?, ?, ?)
  `;

  connection.query(q, [id, username, email, password], (err) => {
    if (err) {
      console.log(err);
      return res.send("Error inserting user");
    }
    res.redirect("/user");
  });
});


//DELETE  // id ke basis pe nikal render krva
app.get("/user/:id/delete", (req, res) => {
  let { id } = req.params;

  let q = "SELECT * FROM user WHERE id=?";
  connection.query(q, [id], (err, result) => {
    if (err) throw err;
    let user = result[0];
    res.render("delete.ejs", { user });
  });
});


//actual delete 
app.delete("/user/:id", (req, res) => {
  let { id } = req.params;
  let { email, password } = req.body;

  let q = "SELECT * FROM user WHERE id=?";
  connection.query(q, [id], (err, result) => {
    if (err) throw err;

    let user = result[0];

    if (user.email !== email || user.password !== password) {
      return res.send("Email ya Password galat hai");
    }

    let q2 = "DELETE FROM user WHERE id=?";
    connection.query(q2, [id], (err) => {
      if (err) throw err;
      res.redirect("/user");
    });
  });
});






app.listen("8080",(req,res)=>{
    console.log("server is responding at 8080");
})


