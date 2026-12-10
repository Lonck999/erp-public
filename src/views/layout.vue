<template>
  <Menu />
  <main>
    <LightBox :lightBoxSwitch="onIdleData.lightBoxSwitch" :small="true" class="clock_jump">
      <div class="light_remind_text normal">
        <p>
          <img src="@/assets/img/icon/alarm.svg" />
        </p>
        <p>系統已偵測到閒置，請重新登入</p>
      </div>
      <div class="btn_box jcc">
        <button type="button" class="btn btn yellow l_size long_size" @click="onIdleData.onLoadEvent">重新登入</button>
      </div>
    </LightBox>
    <v-idle @idle="onIdleData.onIdleEvent" :loop="false" :duration="600" ref="time" />
    <RouterView />
    <GoToTop />
  </main>
</template>

<script>
import Menu from "@/components/Menu.vue";
import GoToTop from "@/components/GoToTop.vue";
import LightBox from "@/components/LightBox.vue";
import { ref, onMounted, onBeforeUnmount } from "vue";
import { useRoute, useRouter } from "vue-router";
export default {
  components: { Menu, GoToTop, LightBox },

  setup() {
    const route = useRoute();
    const router = useRouter();
    const time = ref(null);
    const onIdleData = ref({
      onIdleEvent: () => (onIdleData.value.lightBoxSwitch = true),
      onLoadEvent: () => {
        localStorage.setItem("lastPage", route.fullPath);
        localStorage.removeItem("erpUserInfo");
        localStorage.removeItem("route");
        localStorage.removeItem("_gcl_ls");
        router.push({ path: `/${localStorage.getItem("loginParams")}/Login` });
      },
      lightBoxSwitch: false,
    });

    onMounted(() => {
      document.addEventListener("visibilitychange", handleVisibilityChange);
    });

    onBeforeUnmount(() => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    });

    const handleVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;

      if (time.value?.diff < 1) {
        onIdleData.value.lightBoxSwitch = true;
      }
    }

    return {
      onIdleData,
      time,
    };
  },
};
</script>

<style lang="scss" scoped></style>
