const express = require("express");
const { query, validationResult, matchedData } = require("express-validator");
const app = express();
const PORT = 3000;
app.use(express.json());
//route

//express validator có 1 cách kiểm tra cũ gọi là validation chain
app.get(
  "/hello",
  query("person").notEmpty().withMessage("Person query is requried").escape(),
  (req, res) => {
    const errors = validationResult(req); //lấy lỗi từ req đã note trước đó
    if (errors.isEmpty()) {
      const data = matchedData(req); //lấy những dữ liệu đã đc lọc qua
      //lấy tát data lưu vào database
      console.log(data);

      res.send("hello, bạn " + req.query.person);
    } else {
      res.status(400).json({
        message: "invalid value",
        errors,
      });
    }
  }
);

app.listen(PORT, () => {
  console.log("Server Test Express Validator chay trên port " + PORT);
});
