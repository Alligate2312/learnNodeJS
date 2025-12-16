// tạo 1 server
// http là 1 module có sẵn để tạo ra server bằng noddejs
const http = require("http");
const PORT = 4000;
// tạo ra server, ai ghé sẽ nhận response là hello
const server = http.createServer((req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.end(`"msg": "ahihi JSON nè"`);
});

//server chạy trên port 4000
server.listen(PORT, () => {
  console.log("Server đang chạy ở port: " + PORT);
});
