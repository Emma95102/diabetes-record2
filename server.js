const express = require("express");
const path = require("path");
const app = express();
const PORT = 3000;

// 提供 public 資料夾的靜態檔案（index.html, css, js）
app.use(express.static(path.join(__dirname, "public")));

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
