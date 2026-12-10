<template>
  <LightBox :lightBoxSwitch="lightBoxSwitch" :small="true" class="clock_jump">
    <div class="light_remind_text normal">
      <template v-if="success">
        <p>
          <img src="@/assets/img/icon/check-mark.svg" />
        </p>
        <p>重設成功，請重新登入</p>
      </template>
      <template v-else>
        <p>
          <img src="@/assets/img/icon/warning.svg" />
        </p>
        <p>連結已失效，請重新送出忘記密碼</p>
      </template>
    </div>
    <div class="btn_box jcc">
      <router-link :to="{ name: 'Login', params: { companyName: route.params.companyName } }" class="btn deep l_size long_size">返回登入頁</router-link>
    </div>
  </LightBox>
  <div class="login_box forgot" id="app">
    <div class="left_img"></div>
    <div class="login_content">
      <p class="login_title">重設密碼</p>
      <form class="form" autocomplete="off">
        <label class="text_box pin">
          <span class="eye" :class="{ open: passOpen }" @click="passOpen = !passOpen"></span>
          <input :type="passShow" v-model="verify" autocomplete="off" required :class="{ error: error }" @input="removeError" />
          <b class="title">新密碼</b>
        </label>
        <b class="rule">請至少輸入 8 個字元以上的字母</b>
        <label class="text_box pin">
          <span class="eye" :class="{ open: passOpenSec }" @click="passOpenSec = !passOpenSec"></span>
          <input :type="passShowSec" v-model="store.getPutUpdatePdDataBox.p" autocomplete="off" required :class="{ error: error }" @input="removeError" />
          <b class="title">再次輸入新密碼</b>
        </label>
        <p class="type dis" :class="{ show: error }">
          <span class="show" v-if="errorA"> ！至少輸入8個字(含以上) </span>
          <span class="show" v-else> ！兩次密碼輸入不相同 </span>
        </p>
      </form>
      <a class="login_btn" href="javascript:;" @click="send">
        <Svg name="send"></Svg>
      </a>
      <router-link :to="{ name: 'Login', params: { companyName: route.params.companyName } }" class="btn login_btn back">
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
import { ref, onMounted, computed, onUnmounted } from "vue";
import "@/assets/scss/login.scss";
import Svg from "@/components/ShowSvg.vue";
import LightBox from "@/components/LightBox.vue";
import { useStoreAccount } from "@/store/account";
import { useRoute } from "vue-router";

export default {
  components: { Svg, LightBox },
  setup() {
    const store = useStoreAccount();
    const route = useRoute();
    const error = ref(false);
    const success = ref(false);

    let errorA = ref(false);
    let verify = ref("");
    
    onUnmounted(()=>{
      store.$reset()
    })

    const send = async () => {
      if (verify.value.length < 8) {
        error.value = true;
        errorA.value = true;
        return;
      } else if (verify.value !== store.getPutUpdatePdDataBox.p) {
        error.value = true;
        return;
      } else {
        store.getPutUpdatePdDataBox.enterpriseId = route.params.enterpriseId;
        store.getPutUpdatePdDataBox.verifyCode = route.params.verifyCode;
        document.querySelector("body").classList.add("loading")
        const res = await store.actionPutUpdatePdAsync();
        document.querySelector("body").classList.remove("loading")
        if (res.data.status) {
          success.value = true;
        }
        lightBoxSwitch.value = true;
      }
    };

    const removeError = () => {
      error.value = false;
      errorA.value = false;
    };

    let lightBoxSwitch = ref(false);

    const passOpen = ref(false);
    const passShow = computed(() => {
      if (passOpen.value == true) {
        return "text";
      } else {
        return "password";
      }
    });

    const passOpenSec = ref(false);
    const passShowSec = computed(() => {
      if (passOpenSec.value == true) {
        return "text";
      } else {
        return "password";
      }
    });

    return {
      store,
      Svg,
      LightBox,
      send,
      error,
      errorA,
      removeError,
      verify,
      success,
      lightBoxSwitch,
      passOpen,
      passShow,
      passOpenSec,
      passShowSec,
      route,
    };
  },
};
</script>

<style lang="scss" scoped></style>
