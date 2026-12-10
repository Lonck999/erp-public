<script setup>
import "@/assets/scss/login.scss";
import Svg from "@/components/ShowSvg.vue";
import { useStoreAccount } from "@/store/account";
import { useStoreDropdowns } from "@/store/dropdowns";

import { computed } from "@vue/reactivity";
import { storeToRefs } from "pinia";
import { ref, onMounted, onUnmounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { routeRefresh, dateFactory } from "@/assets/js/common";
import LightBox from "@/components/LightBox.vue";
import axios from "axios";

import { useHead } from "unhead";

useHead({
  title: "Ascend X ERP",
});

const store = useStoreAccount();
const commonStore = useStoreDropdowns();
const { actionGetMenusAsync } = commonStore;
const { resultMenu } = storeToRefs(commonStore);
const route = useRoute();
const router = useRouter();
const error = ref(false);
const lock = ref(false);
const companyName = computed(() => route.path.split("/")[1]);
store.accountParam.companyName = companyName.value;
const lightBoxSwitch = ref(false);
const rememberAccount = getCookie("account");

onUnmounted(() => {
  sessionStorage.removeItem("isReload");
  store.$reset();
  commonStore.$reset();
});

onMounted(async () => {
  document.title = "首頁";
  localStorage.setItem("loginParams", route.params.companyName);
  if (!sessionStorage.getItem("isReload")) {
    sessionStorage.setItem("isReload", true);
    // window.location.reload();
    // 進入登入頁強制reload一次，藉此去強制觸發判斷權限的computed
    router.replace({
      name: "Login",
      params: {companyName: route.params.companyName}
    })
    // 改由路由重導，不用頁面重整
  }

  // remember me check -------
  if (!!rememberAccount) {
    store.accountParam.account = rememberAccount;
    rememberAccountState.value = true;
  } else {
    rememberAccountState.value = false;
  }
});

const loginEvent = async () => {
  lock.value = true;
  store.accountParam.companyName = companyName.value;
  document.querySelector("body").classList.add("loading");
  await store.actionLogin();
  document.querySelector("body").classList.remove("loading");
  if (store.getResultLogin.status) {
    localStorage.setItem("erpUserInfo", JSON.stringify(store.getResultLogin.info));
    
    if (rememberAccountState.value) {
      document.cookie = `account=${store.accountParam.account}; max-age=259200`;
    } else {
      document.cookie = "account= ; max-age=0";
    }

    // route permission -------
    await routeRefresh();
    router.push("/Index");
  } else {
    error.value = true;
    lock.value = false;
  }
};

const passOpen = ref(false);
const passShow = computed(() => {
  if (passOpen.value == true) {
    return "text";
  } else {
    return "password";
  }
});

// remember me -------
const rememberAccountState = ref(false);

function getCookie(name) {
  let value = cookieToObj()[name];

  if (value) return decodeURIComponent(value);
  else return "";
}

function cookieToObj() {
  const cookieObj = {};
  const cookieArr = document.cookie.split(";");
  let cookie;

  for (let i = 0; i < cookieArr.length; i++) {
    cookie = cookieArr[i].trim().split("=");
    cookieObj[cookie[0]] = cookie[1];
  }

  return cookieObj;
}
</script>

<template>
  <div class="login_box" id="app">
    <!-- <LightBox :lightBoxSwitch="lightBoxSwitch" :small="true" class="clock_jump">
      <div class="light_remind_text normal">
        <p>
          <img src="@/assets/img/icon/alarm.svg" />
        </p>
        <p>
          系統預計5/23(二) 12:00-16:00進行資料移轉 <br />
          屆時將停機，待移轉完成後於line群組公告,謝謝！
        </p>
      </div>
      <div class="btn_box jcc">
        <a
          href="javascript:;"
          class="btn btn deep l_size long_size"
          @click="lightBoxSwitch = false"
          >關閉</a
        >
      </div>
    </LightBox> -->
    <div class="left_img"></div>
    <div class="login_content">
      <img src="@/assets/img/logo.svg" class="logo" />
      <p class="login_title">Ascend X ERP</p>
      <form class="form" autocomplete="off">
        <label class="text_box account">
          <input
            type="text"
            :class="{ error: error }"
            autocomplete="off"
            v-model.trim="store.accountParam.account"
            @keyup.enter="loginEvent"
            required
          />
          <b class="title">帳號</b>
        </label>
        <div class="remind_box">
          <div class="radio_box">
            <div class="radio_main checkType">
              <label class="inputC&R">
                <input type="checkbox" v-model="rememberAccountState" />
                <b></b>
                <span>記住我</span>
              </label>
            </div>
          </div>
        </div>
        <label class="text_box pin">
          <span
            class="eye"
            :class="{ open: passOpen }"
            @click="passOpen = !passOpen"
          ></span>
          <input
            :type="passShow"
            :class="{ error: error }"
            autocomplete="off"
            v-model="store.accountParam.pin"
            @keyup.enter="loginEvent"
            required
          />
          <b class="title">密碼</b>
        </label>
        <p class="type">
          <span :class="{ show: error }">！帳號或密碼錯誤</span>
          <!-- <router-link to="/ChangePassword">修改密碼</router-link> -->
          <!-- <router-link to="/Repair">維修中</router-link> -->

          <router-link
            :to="{ name: 'Forgot', params: { companyName } }"
            class="td_brown"
          >
            忘記密碼
          </router-link>
        </p>
      </form>
      <a
        class="login_btn"
        href="javascript:;"
        @click="loginEvent"
        :class="{ lock: lock }"
      >
        <Svg name="login"></Svg>
      </a>
      <!-- <div class="user_information">
        <p>IP位置：192.0.2.1</p>
        <p>系統時間：{{ store.resultCurrentTime? `${dateFactory.dateFormatWithZero(new Date(store.resultCurrentTime))} ${dateFactory.timeFormatWithZeroDeleteSec(new Date(store.resultCurrentTime))}`:"" }}</p>
      </div> -->
    </div>
  </div>
</template>
