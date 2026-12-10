<template>
  <LightBox :lightBoxSwitch="lightBoxSwitch" :small="true" class="clock_jump">
    <div class="light_remind_text normal">
      <p>
        <img src="@/assets/img/icon/send_email.svg" />
      </p>
      系統已寄送變更密碼網址到您的信箱<br />請重新設定密碼，再次進行登入。
    </div>
    <div class="btn_box jcc">
      <router-link :to="{ name: 'Login' }" class="btn deep l_size long_size"
        >返回登入頁</router-link
      >
    </div>
  </LightBox>
  <div class="login_box forgot" id="app">
    <div class="left_img"></div>
    <div class="login_content">
      <p class="login_title">忘記密碼</p>
      <form class="form" autocomplete="off">
        <label class="text_box email">
          <input
            type="text"
            autocomplete="off"
            required
            :class="{ error: errorId || errorGet }"
            v-model="store.accountParam.account"
            @input="(errorId = false), (errorGet = false)"
          />
          <b class="title">帳號</b>
        </label>
        <p class="type dis" :class="{ show: errorId }">
          <span class="show">！請輸入帳號</span>
        </p>
        <p class="type dis" :class="{ show: errorGet }">
          <span class="show">！{{ store.getForgetPdParam.text }}</span>
        </p>
        <div class="verify">
          <label class="text_box num">
            <input
              type="text"
              v-model="verify"
              autocomplete="off"
              required
              :class="{ error: errorBlankCode || errorCode }"
              @input="(errorBlankCode = false), (errorCode = false)"
            />
            <b class="title">驗證碼</b>
          </label>
          <span>
            <PicCode ref="checkCodeRef" />
          </span>
          <b @click="resetNum"><img src="@/assets/img/icon/reset.svg" /></b>
        </div>
        <p class="type dis" :class="{ show: errorBlankCode }">
          <span class="show">！請輸入驗證碼</span>
        </p>
        <p class="type dis" :class="{ show: errorCode }">
          <span class="show">！驗證碼錯誤</span>
        </p>
      </form>
      <a class="login_btn" href="javascript:;" @click="send">
        <Svg name="send"></Svg>
      </a>
      <!-- :to="{
          name: 'Login',
          params: { companyName: route.params.companyName },
        }" -->
      <router-link :to="{ name: 'Login' }" class="btn login_btn back">
        <Svg name="back"></Svg>
      </router-link>
      <!-- <div class="user_information">
        <p>IP位置：192.0.2.1</p>
        <p>系統時間：2022/08/11 AM 09:00</p>
      </div> -->
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted } from "vue";
import "@/assets/scss/login.scss";
import Svg from "@/components/ShowSvg.vue";
import LightBox from "@/components/LightBox.vue";
import PicCode from "@/components/PicCode.vue";
import { useRoute } from "vue-router";
import { computed } from "@vue/reactivity";

import { useStoreAccount } from "@/store/account";

export default {
  components: { Svg, LightBox, PicCode },
  setup() {
    const store = useStoreAccount();
    const errorId = ref();
    const errorBlankCode = ref();
    const errorCode = ref();
    const errorGet = ref();
    const errorText = ref();
    const checkCodeRef = ref(null);
    const route = useRoute();
    let verify = ref("");

    onUnmounted(()=>{
      store.$reset()
    })

    onMounted(()=>{
      document.title = "忘記密碼"
      store.accountParam.companyName = route.params.companyName
    })

    const companyName = computed(() => route.path.split("/")[1]);

    store.accountParam.companyName = companyName.value;

    const resetNum = ref(() => {
      checkCodeRef.value.handleDraw();
    });

    const send = async () => {
      errorId.value = false;
      errorBlankCode.value = false;
      errorCode.value = false;
      errorGet.value = false;
      errorText.value = false;
      if (
        store.accountParam.account !== "" &&
        verify.value == checkCodeRef.value.imgCode
      ) {
        document.querySelector("body").classList.add("loading")
        await store.actionForgotAsync();
        document.querySelector("body").classList.remove("loading")
        if (store.getForgetPdParam.status == true) {
          lightBoxSwitch.value = true;
          return;
        } else {
          errorGet.value = true;
          verify.value = "";
          checkCodeRef.value.handleDraw();
          return;
        }
      }
      if (store.accountParam.account == "") {
        errorId.value = true;
      } else {
        checkCodeRef.value.handleDraw();
        if (verify.value == "") {
          errorBlankCode.value = true;
        } else if (verify.value !== checkCodeRef.value.imgCode) {
          errorCode.value = true;
        }
      }
    };

    let lightBoxSwitch = ref(false);

    const closeLightBox = () => {
      lightBoxSwitch.value = false;
    };

    return {
      store,
      errorId,
      errorBlankCode,
      errorCode,
      errorGet,
      errorText,
      send,
      LightBox,
      Svg,
      lightBoxSwitch,
      closeLightBox,
      checkCodeRef,
      verify,
      resetNum,
      route,
      companyName,
    };
  },
};
</script>

<style lang="scss" scoped></style>
