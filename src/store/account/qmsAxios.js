// src/store/account/qmsAxios.js
import axios from "axios";

const qmsaxios = axios.create();

// 第一次初始化：載入 public 中的設定檔 urlConfig.json
// process.env.BASE_URL 在 Vue2 + Webpack 中會自動依部署路徑切換
qmsaxios.get(process.env.BASE_URL + "urlConfig.json")
  .then(res => {
    qmsaxios.defaults.baseURL = res.data.urlQ;
    // console.log("QMS Axios baseURL 設定為：", qmsaxios.defaults.baseURL);
  })
  .catch(err => {
    console.error("讀取 url 發生錯誤：", err);
  });

export default qmsaxios;
