<template>
  <div>
    <div class="user_information_box">
      <div class="user_information">
        <div class="mode_picker">
          <a href="javascript:;" class="menu_btn" @click="menuBtn">
            <Svg name="hamburger"></Svg>
          </a>
          <!-- <div class="dark_mode">
            切換深色版
            <label class="slide" :class="modeSwitch ? 'focus' : null">
              <input
                type="checkbox"
                name="dark_mode_switch"
                v-model="modeSwitch"
              />
              <b></b>
            </label>
          </div> -->
        </div>
        <ul class="bread_box">
          <li
            class="bread"
            v-for="(bread, index) in breadChinese"
            :key="index"
            :class="index == breadChinese.length - 1 ? 'focus' : null"
          >
            <router-link :to="bread.link">
              {{ bread.text }}
            </router-link>
          </li>
        </ul>

        <div class="user_box">
          <div class="user">
            <span>{{ erpUserInfo.companyName }}</span>
            <span>{{ erpUserInfo.departmentName }}</span>
            <span>{{ erpUserInfo.employeeCode }}</span>
            <span>{{ erpUserInfo.employeeName }}</span>
          </div>

          <router-link
            title="職員基本資訊"
            :to="{ name: 'EmployeeForLogin' }"
            class="btn line sign_out img_w16 mr_0d5rem"
          >
            <Svg name="account"></Svg>
          </router-link>

          <router-link
            title="修改密碼"
            :to="{ name: 'PasswordChange' }"
            class="btn line sign_out img_w16 mr_0d5rem"
          >
            <Svg name="pin"></Svg>
          </router-link>

          <a
            href="javascript:;"
            title="登出"
            class="btn line sign_out"
            @click="logOut"
          >
            <Svg name="sign_out"></Svg>
          </a>
        </div>
      </div>
      <div class="user_content_out">
        <span>IP位置：{{ erpUserInfo.ipAddress }}</span>
        <span>登入時間：{{ erpUserInfo.loginTime }}</span>
      </div>
    </div>
    <div class="user_information_box alter">
      <div class="user_information">
        <div class="user_box">
          <div class="user">
            <span class="full">{{ erpUserInfo.companyName }}</span>
            <span class="full">{{ erpUserInfo.departmentName }}</span>
            <span>{{ erpUserInfo.employeeCode }}</span>
            <span>{{ erpUserInfo.employeeName }}</span>
          </div>
        </div>
        <div class="mode_picker">
          <!-- <div class="dark_mode">
            切換淺色版
            <label class="slide" :class="modeSwitch ? 'focus' : null">
              <input
                type="checkbox"
                name="dark_mode_switch"
                v-model="modeSwitch"
              />
              <b></b>
            </label>
          </div> -->
          <div class="btn_box">
            <router-link
              title="職員基本資訊"
              :to="{ name: 'EmployeeForLogin' }"
              class="btn line sign_out"
              @click="$emit('closeRwdMenuEvent', true)"
            >
              <Svg name="account"></Svg>
            </router-link>
            <router-link
              title="修改密碼"
              :to="{ name: 'PasswordChange' }"
              class="btn line sign_out"
              @click="$emit('closeRwdMenuEvent', true)"
            >
              <Svg name="pin"></Svg>
            </router-link>
            <a
              href="javascript:;"
              title="登出"
              class="btn line sign_out"
              @click="logOut"
            >
              <Svg name="sign_out"></Svg>
            </a>
          </div>
        </div>
      </div>
      <div class="user_content_out">
        <span>IP位置：{{ erpUserInfo.ipAddress }}</span>
        <span>登入時間：{{ erpUserInfo.loginTime }}</span>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, watch, onMounted, reactive } from "vue";
import { useRoute, useRouter } from "vue-router";
import pathName from "@/router/path.js";
import Svg from "@/components/ShowSvg.vue";
import dayjs from "dayjs";

export default {
  components: { Svg },
  setup(props, { emit }) {
    const router = useRouter();
    const route = useRoute();
    const breadChinese = [{ text: "首頁", link: "/Index" }];
    const bread = pathName.pathName.find(
      // (e) => e.eng.split("/")[1] === route.path.split("/")[1]
      (e) => e.eng.split("/").at(-1) === route.name
    );

    if (bread.cn[0].text !== "首頁") {
      bread.cn.forEach((e) => breadChinese.push(e));
    }

    const modeSwitch = ref(false);

    // 抓取登入時，放在 localStorage 的資料
    const erpUserInfo = reactive(JSON.parse(localStorage.getItem("erpUserInfo")));

    // 時間格式轉換
    erpUserInfo.loginTime = dayjs(erpUserInfo.loginTime).format("YYYY/MM/DD A hh:mm");

    const menuBtn = () => {
      // 切換迷你版事件
      document.querySelector("nav").classList.toggle("mini_size");
      let situation = !!document.querySelector(".mini_size");
      document.querySelectorAll(".menu_first > li").forEach((e) => {
        if (e.classList.contains("open") || e.classList.contains("mini_open")) {
          e.classList.toggle("open");
          e.classList.toggle("mini_open");
        }
      });
      document.querySelectorAll(".menu_third").forEach((e) => {
        if (situation) {
          e.style.height = "0px";
        } else {
          if (e.parentElement.classList.contains("open")) {
            e.style.height = `${e.querySelectorAll("li").length * 54}px`;
          }
        }
      });
      document.querySelectorAll(".menu_second").forEach((e) => {
        if (situation) {
          e.style.height = "0px";
        } else {
          if (e.parentElement.classList.contains("open")) {
            e.style.height = `${e.querySelectorAll("li").length * 54}px`;
          }
        }
      });
    };

    const logOut = () => {
      // 登出事件
      localStorage.removeItem("erpUserInfo");
      localStorage.removeItem("YuninMgmtUserInfo");
      localStorage.removeItem("route");
      localStorage.removeItem("lastPage");
      localStorage.removeItem("_gcl_ls");
      router.push({
        name: "Login",
        params: { companyName: localStorage.loginParams },
      });
    };

    watch(modeSwitch, (open) => {
      // 深色版開關
      open
        ? document.querySelector("#app").classList.add("dark")
        : document.querySelector("#app").classList.remove("dark");
    });

    onMounted(async () => {
      if (document.querySelector("#app").classList.value === "dark")
        modeSwitch.value = true;
      // 切換頁面後也能保持深色版
      emit("erpUserInfo", erpUserInfo);
    });

    const closeRwdMenu = () => {
      emit(true, "closeRwdMenuEvent");
    };

    return {
      breadChinese,
      erpUserInfo,
      modeSwitch,
      erpUserInfo,
      menuBtn,
      logOut,
      closeRwdMenu,
    };
  },
};
</script>
