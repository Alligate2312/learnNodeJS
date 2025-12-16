// dùng express để tạo server thay cho http
// nhưng vẫn xài commonjs
const express = require("express");
const app = express();
const PORT = 4000;

app.get("/ahihi", (req, res) => {
  res.send("Cười cái qq");
});

app.get("/user", (req, res) => {
  res.send("Đẹp trai qué >:3");
});

app.listen(PORT, () => {
  console.log("Server express đang mở trên port: " + PORT);
});
