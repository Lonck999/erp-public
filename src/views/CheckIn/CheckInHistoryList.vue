<script setup>
import ShowSvg from "@/components/ShowSvg.vue";
import UserInformation from "@/components/UserInformation.vue";
import { useStoreCheckIn } from "@/store/checkIn";
import { storeToRefs } from "pinia";
import { onMounted, onUnmounted, ref, watchEffect } from "vue";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import { routeInfo, resetEvent } from "@/assets/js/common";
import { computed } from "@vue/reactivity";
import LightBox from "@/components/LightBox.vue";
// 3rd party plugin
import dayjs from "dayjs";
import { useWindowSize } from "@vueuse/core";

// out title
defineProps({
  title: String,
});

// route limit
let routeLimit = computed(() =>
  routeInfo.value.find((item) => item.menuName === "CheckInList")
);

// route
const route = useRoute();
const router = useRouter();
const companyId = Number(route.params.companyId);
const clocktimeId = Number(route.params.clocktimeId);
const clocktimeHistoryId = Number(route.params.clocktimeHistoryId);

// store clocktime
const store = useStoreCheckIn();
const { param_historyTime: param, data_historyTime } = storeToRefs(store);
const { getClocktimeHistoryAsync, deleteClocktimeHistoryAsync } = store;

// 動態 c${ 1 ~ 4 } class 加入
const free_amount = ref();
const amount_list = ref([]);
function countFreeAmount(refBind, list) {
  refBind?.map((item) => list.push(item.children.length));
}

const currentClocktime = computed(() => {
  return data_historyTime.value.infos?.find((item) => item.isCurrent);
});

onMounted(async () => {
  document.querySelector("body").classList.add("loading");
  param.value.clocktimeId = clocktimeId;
  store.param_historyTime.clocktimeHistoryId = null;
  await getClocktimeHistoryAsync();
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
});

onBeforeRouteLeave(async(to)=>{
  // 該事件在跳轉時執行
  const whitelist = [
    "CheckInList",
    "CheckInAdd",
    "CheckInView",
    "CheckInEdit",
    "CheckInEmployeeEdit",
    "CheckInHistoryList",
    "CheckInHistoryEdit",
    "CheckInHistoryAdd",
    "CheckInHistoryView",
    "CheckInHistoryCopy",
  ];
  // 設置白名單，訪問以下的名稱就可以保留搜尋條件
  if (
    whitelist.indexOf(to.name) === -1
  ) {
    // 如果不在白名單，就直接reset
    await resetEvent("checkIn");
  }
});

// delete
const lightBoxSwitch = ref(false);
const deleteClocktimeHistoryId = ref();
const deleteBtn = (clocktimeHistoryId) => {
  deleteClocktimeHistoryId.value = clocktimeHistoryId;
  lightBoxSwitch.value = true;
};

const deleteConfirm = async () => {
  document.querySelector("body").classList.add("loading");
  await deleteClocktimeHistoryAsync(deleteClocktimeHistoryId.value);
  lightBoxSwitch.value = false;
  await getClocktimeHistoryAsync();
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

// general
const { width: windowWidth } = useWindowSize();
const inMobile = computed(() => windowWidth.value < 1023);
</script>

<template>
  <LightBox :lightBoxSwitch="lightBoxSwitch" small>
    <div class="light_remind_text">
      <div class="remind_img">
        <img src="@/assets/img/clock/error.svg" class="bg" />
        <img src="@/assets/img/clock/error_in.svg" class="mark" />
      </div>
      是否要刪除資料?
    </div>
    <div class="btn_box jcc">
      <button class="btn yellow l_size" @click="deleteConfirm()">是</button>
      <button class="btn gray l_size" @click="lightBoxSwitch = false">
        否
      </button>
    </div>
  </LightBox>

  <div class="content_box">
    <UserInformation />
    <template v-if="currentClocktime">
      <p class="out_title">目前歷程</p>
      <div class="table_box">
        <table>
          <thead>
            <tr>
              <th><span>規則名稱</span></th>
              <th><span>建立日期</span></th>
              <th><span>生效日期</span></th>
              <th><span>操作</span></th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td data-name="規則名稱">
                <span>{{ currentClocktime?.clocktimeName }}</span>
              </td>
              <td data-name="建立日期">
                <span>{{
                  dayjs(currentClocktime?.createDate).format("YYYY/MM/DD")
                }}</span>
              </td>
              <td data-name="生效日期">
                <span>{{
                  dayjs(currentClocktime?.effectDate).format("YYYY/MM/DD")
                }}</span>
              </td>
              <td class="from_tools" :class="`c${amount_list[0]}`">
                <div class="from_tools_box free_amount">
                  <router-link
                    v-if="routeLimit.isRead"
                    :to="{
                      name: 'CheckInHistoryView',
                      params: {
                        companyId: companyId,
                        clocktimeId: currentClocktime.clocktimeId,
                        clocktimeHistoryId: currentClocktime.clocktimeHistoryId,
                      },
                    }"
                    class="td_green"
                  >
                    <ShowSvg name="detail"></ShowSvg>
                    檢視
                  </router-link>
                  <template v-if="routeLimit.isUpdate">
                    <router-link
                      v-if="dayjs().isBefore(`${currentClocktime.effectDate}`)"
                      :to="{
                        name: 'CheckInHistoryEdit',
                        params: {
                          companyId: companyId,
                          clocktimeId: currentClocktime.clocktimeId,
                          clocktimeHistoryId:
                            currentClocktime.clocktimeHistoryId,
                        },
                      }"
                      class="td_brown"
                    >
                      <ShowSvg name="edit"></ShowSvg>
                      編輯
                    </router-link>
                  </template>
                  <template v-if="routeLimit.isDelete">
                    <a
                      v-if="
                        currentClocktime.clocktimeHistoryId !==
                          clocktimeHistoryId &&
                        dayjs().isBefore(`${currentClocktime.effectDate}`)
                      "
                      href="javascript:;"
                      class="td_red"
                      @click="deleteBtn(currentClocktime.clocktimeHistoryId)"
                    >
                      <ShowSvg name="remove"></ShowSvg>
                      刪除
                    </a>
                  </template>
                  <router-link
                    v-if="routeLimit.isUpdate"
                    :to="{
                      name: 'CheckInHistoryCopy',
                      params: {
                        companyId: companyId,
                        clocktimeId: currentClocktime.clocktimeId,
                        clocktimeHistoryId: currentClocktime.clocktimeHistoryId,
                      },
                    }"
                    class="td_blue"
                  >
                    <ShowSvg name="duplicate"></ShowSvg>
                    複製
                  </router-link>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
    <!-- history list -->
    <p class="out_title">歷程記錄</p>
    <div v-if="routeLimit.isCreate" class="tool_box nowrap">
      <div class="btn_box listUse">
        <router-link
          :to="{
            name: 'CheckInHistoryAdd',
            params: {
              companyId: companyId,
              clocktimeId: clocktimeId,
            },
          }"
          class="btn yellow"
        >
          <img src="@/assets/img/icon/add.svg" />
          新增
        </router-link>
        <router-link
          :to="{
            name: 'CheckInList',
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
            <th class="w_50"></th>
            <th><span>規則名稱</span></th>
            <th><span>建立日期</span></th>
            <th><span>生效日期</span></th>
            <th class="from_tools">
              <span>操作</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <template
            v-for="(data, index) in data_historyTime.infos"
            :key="data.clocktimeHistoryId"
          >
            <tr :class="{ double_border: data.isCurrent && inMobile }">
              <td v-if="!inMobile" class="none_title">
                <div v-if="data.isCurrent" class="radio_box title jcc disabled">
                  <div class="radio_main checkType">
                    <label>
                      <input
                        type="checkbox"
                        disabled
                        :checked="data.isCurrent"
                      />
                      <b></b>
                    </label>
                  </div>
                </div>
              </td>
              <td
                data-name="規則名稱"
                :class="{ current_effect: data.isCurrent && inMobile }"
              >
                <span>{{ data.clocktimeName }}</span>
              </td>
              <td data-name="建立日期">
                <span>{{ dayjs(data.createDate).format("YYYY/MM/DD") }}</span>
              </td>
              <td data-name="生效日期">
                <span>{{ dayjs(data.effectDate).format("YYYY/MM/DD") }}</span>
              </td>
              <td class="from_tools" :class="`c${amount_list[index]}`">
                <div class="from_tools_box free_amount" ref="free_amount">
                  <router-link
                    v-if="routeLimit.isRead"
                    :to="{
                      name: 'CheckInHistoryView',
                      params: {
                        companyId: companyId,
                        clocktimeId: data.clocktimeId,
                        clocktimeHistoryId: data.clocktimeHistoryId,
                      },
                    }"
                    class="td_green"
                  >
                    <ShowSvg name="detail"></ShowSvg>
                    檢視
                  </router-link>
                  <template v-if="routeLimit.isUpdate">
                    <router-link
                      v-if="dayjs().isBefore(`${data.effectDate}`)"
                      :to="{
                        name: 'CheckInHistoryEdit',
                        params: {
                          companyId: companyId,
                          clocktimeId: data.clocktimeId,
                          clocktimeHistoryId: data.clocktimeHistoryId,
                        },
                      }"
                      class="td_brown"
                    >
                      <ShowSvg name="edit"></ShowSvg>
                      編輯
                    </router-link>
                  </template>
                  <template v-if="routeLimit.isDelete">
                    <a
                      v-if="
                        data.clocktimeHistoryId !== clocktimeHistoryId &&
                        dayjs().isBefore(`${data.effectDate}`)
                      "
                      href="javascript:;"
                      class="td_red"
                      @click="deleteBtn(data.clocktimeHistoryId)"
                    >
                      <ShowSvg name="remove"></ShowSvg>
                      刪除
                    </a>
                  </template>
                  <router-link
                    v-if="routeLimit.isUpdate"
                    :to="{
                      name: 'CheckInHistoryCopy',
                      params: {
                        companyId: companyId,
                        clocktimeId: data.clocktimeId,
                        clocktimeHistoryId: data.clocktimeHistoryId,
                      },
                    }"
                    class="td_blue"
                  >
                    <ShowSvg name="duplicate"></ShowSvg>
                    複製
                  </router-link>
                </div>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style lang="scss" scoped></style>
