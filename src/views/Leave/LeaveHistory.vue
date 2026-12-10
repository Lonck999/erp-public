<template>
  <div class="content_box">
    <UserInformation />
    <LightBox :lightBoxSwitch="lightBoxSwitch" :small="true">
      <div class="light_remind_text">
        <div class="remind_img">
          <img src="@/assets/img/clock/error.svg" class="bg" />
          <img src="@/assets/img/clock/error_in.svg" class="mark" />
        </div>
        是否要刪除資料?
      </div>
      <div class="btn_box jcc">
        <button class="btn yellow l_size" @click="deleteData()">是</button>
        <button class="btn gray l_size" @click="lightBoxSwitch = false">
          否
        </button>
      </div>
    </LightBox>
    <p class="out_title">目前假別</p>
    <div class="table_box">
      <table>
        <thead>
          <tr>
            <th class="tc w_120">
              <span>建立日期</span>
            </th>
            <th class="tc w_120">
              <span>生效日期</span>
            </th>
            <th class="tc">
              <span>備註</span>
            </th>
            <th class="from_tools">
              <span>操作</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(item, id) in store.resultCompanyLeaveHistory.current"
            :key="id"
          >
            <td data-name="建立日期" class="tc">
              {{ dateFactory.dateFormatWithZero(new Date(item.createDate)) }}
            </td>
            <td data-name="生效日期" class="tc">
              {{ dateFactory.dateFormatWithZero(new Date(item.effectDate)) }}
            </td>
            <td data-name="備註" class="tc">
              {{ item.leaveNotice }}
            </td>
            <td class="from_tools" :class="`c${amount_list[id]}`">
              <div class="from_tools_box free_amount" ref="free_amount">
                <router-link
                  v-if="routeLimit.isRead"
                  :to="{
                    name: 'LeaveView',
                    params: {
                      companyId: route.params.companyId,
                      companyLeaveId: route.params.companyLeaveId,
                      companyLeaveHistoryId: route.params.companyLeaveHistoryId,
                    },
                  }"
                  class="td_green"
                >
                  <Svg name="detail"></Svg>
                  檢視
                </router-link>
                <router-link
                  v-if="
                    routeLimit.isUpdate &&
                    (
                      (new Date(item.effectDate) - new Date()) /
                      3600000
                    ).toFixed(0) >= -24
                  "
                  :to="{
                    name: 'LeaveEdit',
                    params: {
                      companyId: route.params.companyId,
                      companyLeaveId: route.params.companyLeaveId,
                      companyLeaveHistoryId: route.params.companyLeaveHistoryId,
                    },
                  }"
                  class="td_brown"
                >
                  <Svg name="edit"></Svg>
                  編輯
                </router-link>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="out_title">{{ title }}</p>
    <div class="tool_box">
      <div class="btn_box listUse">
        <router-link
          v-if="routeLimit.isCreate"
          :to="{
            name: 'LeaveAdd',
            params: {
              companyId: route.params.companyId,
              companyLeaveId: route.params.companyLeaveId,
              companyLeaveHistoryId: 0,
            },
          }"
          class="btn yellow"
        >
          <img src="@/assets/img/icon/add.svg" />
          新增
        </router-link>
        <router-link
          :to="{
            name: 'LeaveList',
          }"
          class="btn gray"
        >
          <img src="@/assets/img/icon/turn-back.svg" />
          返回
        </router-link>
      </div>
    </div>
    <div class="table_box">
      <table>
        <thead>
          <tr>
            <th class="tc w_50"><span></span></th>
            <th class="tc w_120">
              <span>建立日期</span>
            </th>
            <th class="tc w_120">
              <span>生效日期</span>
            </th>
            <th class="tc">
              <span>備註</span>
            </th>
            <th class="from_tools">
              <span>操作</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(item, id) in store.resultCompanyLeaveHistory.infos"
            :key="id"
            :class="{ double_border: item.isCurrent && inMobile }"
          >
            <td v-if="!inMobile" class="none_title">
              <div v-if="item.isCurrent" class="radio_box title jcc disabled">
                <div class="radio_main checkType">
                  <label>
                    <input type="checkbox" disabled :checked="item.isCurrent" />
                    <b></b>
                  </label>
                </div>
              </div>
            </td>
            <td
              data-name="建立日期"
              class="tc"
              :class="{ current_effect: item.isCurrent && inMobile }"
            >
              <span>
                {{ dateFactory.dateFormatWithZero(new Date(item.createDate)) }}
              </span>
            </td>
            <td data-name="生效日期" class="tc">
              <span>
                {{ dateFactory.dateFormatWithZero(new Date(item.effectDate)) }}
              </span>
            </td>
            <td data-name="備註" class="tc">{{ item.leaveNotice }}</td>
            <td class="from_tools" :class="`c${amount_list[id + 1]}`">
              <div class="from_tools_box free_amount" ref="free_amount">
                <router-link
                  v-if="routeLimit.isRead"
                  :to="{
                    name: 'LeaveView',
                    params: {
                      companyId: route.params.companyId,
                      companyLeaveId: item.companyLeaveId,
                      companyLeaveHistoryId: item.companyLeaveHistoryId,
                    },
                  }"
                  class="td_green"
                >
                  <Svg name="detail"></Svg>
                  檢視
                </router-link>
                <router-link
                  v-if="
                    routeLimit.isUpdate &&
                    (
                      (new Date(item.effectDate) - new Date()) /
                      3600000
                    ).toFixed(0) >= -24
                  "
                  :to="{
                    name: 'LeaveEdit',
                    params: {
                      companyId: route.params.companyId,
                      companyLeaveId: item.companyLeaveId,
                      companyLeaveHistoryId: item.companyLeaveHistoryId,
                    },
                  }"
                  class="td_brown"
                >
                  <Svg name="edit"></Svg>
                  編輯
                </router-link>
                <router-link
                  class="td_blue"
                  v-if="routeLimit.isRead"
                  :to="{
                    name: 'LeaveAdd',
                    params: {
                      companyId: route.params.companyId,
                      companyLeaveId: route.params.companyLeaveId,
                      companyLeaveHistoryId: item.companyLeaveHistoryId,
                    },
                  }"
                >
                  <Svg name="duplicate"></Svg>
                  複製
                </router-link>
                <a
                  href="javascript:;"
                  class="td_red"
                  v-if="
                    !item.isCurrent &&
                    routeLimit.isDelete &&
                    (
                      (new Date(item.effectDate) - new Date()) /
                      3600000
                    ).toFixed(0) >= -24
                  "
                  @click="showLightBox(item.companyLeaveHistoryId)"
                >
                  <Svg name="delete"></Svg>
                  刪除
                </a>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script>
import UserInformation from "@/components/UserInformation.vue";
import Svg from "@/components/ShowSvg.vue";
import { ref, onMounted, computed, onUnmounted } from "vue";
import LightBox from "@/components/LightBox.vue";
import { routeInfo } from "@/assets/js/common";
import { useStoreCompanyLeave } from "@/store/companyLeave";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import { format, dateFactory, resetEvent } from "@/assets/js/common.js";
import { useWindowSize } from "@vueuse/core";

export default {
  props: {
    title: String,
  },
  components: {
    UserInformation,
    Svg,
    LightBox,
  },
  setup() {
    onBeforeRouteLeave(async(to)=>{
      // 該事件在跳轉時執行
      const whitelist = [
        "LeaveList",
        "LeaveView",
        "LeaveHistory",
        "LeaveEdit",
        "LeaveAdd",
      ];
      // 設置白名單，訪問以下的名稱就可以保留搜尋條件
      if (
        whitelist.indexOf(
          to.name
        ) === -1
      ) {
        // 如果不在白名單，就直接reset
        await resetEvent("leave");
      }
    });

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      store.getCompanyLeaveHistoryParam.companyLeaveHistoryId = "";
      store.getCompanyLeaveHistoryParam.companyLeaveId = parseInt(
        route.params.companyLeaveId
      );
      await store.actionGetCompanyLeaveHistoryAsync();
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    });

    const lightBoxSwitch = ref(false);
    const store = useStoreCompanyLeave();
    const route = useRoute();
    const router = useRouter();
    const routeLimit = computed(() =>
      routeInfo.value.find((item) => item.menuName === "LeaveList")
    );

    const showLightBox = (id) => {
      lightBoxSwitch.value = true;
      store.deleteCompanyLeaveHistoryParam = id;
    };

    const deleteData = async () => {
      document.querySelector("body").classList.add("loading");
      await store.actionDeleteCompanyLeaveHistoryAsync();
      lightBoxSwitch.value = false;
      await store.actionGetCompanyLeaveHistoryAsync();
      countFreeAmount(free_amount.value, amount_list.value);
      document.querySelector("body").classList.remove("loading");
    };

    // 動態 c${ 1 ~ 4 } class 加入
    const free_amount = ref();
    const amount_list = ref([]);
    function countFreeAmount(refBind, list) {
      refBind?.map((item) => list.push(item.children.length));
    }

    // window size
    const { width: windowWidth } = useWindowSize();
    const inMobile = computed(() => windowWidth.value < 1023);

    return {
      lightBoxSwitch,
      store,
      dateFactory,
      route,
      routeLimit,
      free_amount,
      amount_list,
      inMobile,
      format,
      showLightBox,
      deleteData,
    };
  },
};
</script>
