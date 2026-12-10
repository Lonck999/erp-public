import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import router from "./router";
import axios from "axios";
import { createMetaManager } from "vue-meta";
// import { createHead } from "unhead";
import Vidle from "v-idle-3";

import qmsaxios from "@/store/account/qmsAxios";

import "@/assets/scss/all.scss";

const app = createApp(App);
// const head = createHead();

axios.get("@/../urlConfig.json").then((res) => {
  axios.defaults.baseURL = res.data.url; // 直接從public的json檔去抓取
});

// QMS API
// qmsaxios.get(process.env.BASE_URL + "urlConfig.json").then((res) => {
//   qmsaxios.defaults.baseURL = res.data.urlQ; // 例如：Q 系統 API
//   console.log("QMS Axios baseURL 設定為：", qmsaxios.defaults.baseURL);
// });

// build 這兩個網址 給桓榕
// axios.defaults.baseURL = "http://api.example.com/YuninERP/api"; // 給PM測的版本
// axios.defaults.baseURL = "https://api.example.com/YuninERP/api"; // 正式上線的版本

//-------
// axios.defaults.baseURL = "http://api.example.com/YuninERP/api"; // 給莉莉測的版本
// axios.defaults.baseURL = "https://localhost:7221/api";
app
  .use(router)
  .use(createPinia())
  .use(
    createMetaManager(false, {
      meta: { tag: "meta", nameless: true },
    }),
  )
  .use(Vidle);

// router.beforeEach((to, from, next) => {
//   console.log('params:', to.params); // 這裡一定有最新的 params
//   next();
// });

axios.interceptors.request.use(
  (config) => {
    const JwtToken = JSON.parse(localStorage.getItem("erpUserInfo"))?.token;

    if (JwtToken) {
      config.headers.Authorization = `Bearer ${JwtToken}`;
    }

    // if (localStorage.getItem("JwtToken")) {
    //   config.headers.Authorization =
    //     "Bearer " + localStorage.getItem("JwtToken");
    // }

    return config;
  },
  (error) => {
    if (error.response.status === 401) {
      // localStorage.removeItem("JwtToken");
      localStorage.removeItem("erpUserInfo");
      router.push({ path: "/CyberCloud/Login" });
    }
    return Promise.reject(error);
  },
);

axios.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response.status === 401) {
      localStorage.removeItem("erpUserInfo");
      router.push({ path: `/${localStorage.getItem("loginParams")}/Login` });
      return Promise.reject(error);
    }
  },
);

app.mount("#app");
