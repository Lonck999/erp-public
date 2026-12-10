<template>
  <div class="login_box repair" id="app">
    <div class="left_img"></div>
    <div class="login_content">
      <p class="login_title">404 Not Found</p>
      <p class="text">查無此頁面，請返回上一頁，或洽詢資訊人員。</p>
      <div class="btn_box jcc">
        <router-link
          to="#"
          class="btn deep l_size long_size"
          @click="$router.go(-1)"
          >返回上一頁</router-link
        >
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed } from "vue";
import "@/assets/scss/login.scss";

export default {
  components: {},
  setup() {
    return {};
  },
};
</script>

<style lang="scss" scoped>
.btn_box {
  margin-top: 1.5rem;
}
</style>
