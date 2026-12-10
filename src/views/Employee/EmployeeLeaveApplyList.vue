<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { onBeforeRouteLeave, useRouter, useRoute } from "vue-router";
import { storeToRefs } from "pinia";

import { routeInfo } from "@/assets/js/common";

import UserInformation from "@/components/UserInformation.vue";
import ShowSvg from "@/components/ShowSvg.vue";
import Pagination from "@/components/Pagination.vue";
import LightBox from "@/components/LightBox.vue";
import SortBtn from "@/components/SortBtn.vue";

import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";
import { useStoreEmployeeLeave } from "@/store/employeeLeave";

import dayjs from "dayjs";

const props = defineProps({
  title: String,
});



const store = useStoreEmployeeLeave();
const { actionGetLeaveApplyRangesListAsync, actionDelLeaveApplyRangesAsync } = store;
const { getLeaveApplyRangesListParam: param_get, resultLeaveApplyRangesList: data_get } = storeToRefs(store);

const date_start = ref(null);
const date_end = ref(null);

const sessionParam = JSON.parse(sessionStorage.getItem("paramGet_leaveApplyList"));

const route = useRoute();

onMounted(async () => {
  document.querySelector("body").classList.add("loading");

  if (sessionParam) {
    param_get.value = sessionParam;
    sessionStorage.removeItem("paramGet_leaveApplyList");
  }
  param_get.value.employeeId = parseInt(route.params.employeeId);

  await actionGetLeaveApplyRangesListAsync();
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
});

const searchEvent = async () => {
  // 開始時間大於結束時間，則清空結束時間
  if (date_start.value && date_end.value) {
    if (dayjs(date_start.value).isAfter(dayjs(date_end.value, "day"))) {
      date_end.value = null;
    }
  }

  // 處理搜尋日期的格式給post參數
  if (date_start.value) {
    param_get.value.searchStartDate = dayjs(date_start.value).format("YYYY/MM/DD");
  } else {
    param_get.value.searchStartDate = "";
  }

  if (date_end.value) {
    param_get.value.searchEndDate = dayjs(date_end.value).format("YYYY/MM/DD");
  } else {
    param_get.value.searchEndDate = "";
  }
  await actionGetLeaveApplyRangesListAsync();
}

onUnmounted(() => {
  data_get.value = {};
  store.$reset();
});

onBeforeRouteLeave((to, from) => {
  const whitelist = ["EmployeeList", "EmployeeLeaveApply"];
  if (whitelist.includes(to.name)) {
    sessionStorage.setItem(
      "paramGet_leaveApplyList",
      JSON.stringify(param_get.value)
    );
  } else {
    sessionStorage.removeItem("paramGet_leaveApplyList");
  }
});

// 動態 c${ 1 ~ 4 } class 加入
const free_amount = ref();
const amount_list = ref([]);
function countFreeAmount(refBind, list) {
  refBind?.map((item) => list.push(item.children.length));
}

// ------------

const routeLimit = computed(() => {
  return routeInfo.value.find((item) => item.menuName === "EmployeeList");
});

const format = (date) => {
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  return `${year}/${month}/${day}`;
};

const pageChange = async (goToPage) => {
  document.querySelector("body").classList.add("loading");

  param_get.value.currentPage = goToPage;
  await actionGetLeaveApplyRangesListAsync();

  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

const pageSizeChange = async (pageSize) => {
  document.querySelector("body").classList.add("loading");

  param_get.value.pageSize = pageSize;
  param_get.value.currentPage = 1;
  await actionGetLeaveApplyRangesListAsync();

  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

// -------

const deleteEvent = async (id) => {
  document.querySelector("body").classList.add("loading");
  await actionDelLeaveApplyRangesAsync(id);
  await actionGetLeaveApplyRangesListAsync();
  document.querySelector("body").classList.remove("loading");
}

const sortEvent = async (sortName) => {
  document.querySelector("body").classList.add("loading");

  if (param_get.value.orderBy === sortName) {
    if (param_get.value.isDesc) {
      param_get.value.isDesc = false;
      param_get.value.orderBy = "";
    } else {
      param_get.value.isDesc = true;
    }
  } else {
    param_get.value.orderBy = sortName;
    param_get.value.isDesc = false;
  }
  await actionGetLeaveApplyRangesListAsync();

  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

// ------
// const showErrorLightBox = ref(false);
// const message_error = ref("");

</script>

<template>
  <div class="content_box">
    <UserInformation />

    <p class="out_title">{{ title }}</p>

    <!-- <LightBox :lightBoxSwitch="showErrorLightBox" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ message_error }}
        </p>
      </div>
      <div class="btn_box jcc">
        <a
          href="javascript:;"
          class="btn deep l_size long_size"
          @click="(showErrorLightBox = false), (message_error = '')"
        >
          關閉
        </a>
      </div>
    </LightBox> -->

    <div class="tool_box">
      <div class="search_box">
        <div class="text_box has_icon date">
          <label class="text_main">
            <Datepicker
              class="date_picker_fit"
              :class="{ haveVal: date_start }"
              week-start="0"
              locale="zh-TW"
              hideOffsetDates
              autoApply
              showNowButton
              nowButtonLabel="TODAY"
              :clearable="true"
              :enableTimePicker="false"
              :format="format"
              v-model="date_start"
              @update:model-value="searchEvent()"
            >
              <template #input-icon>
                <ShowSvg name="date"></ShowSvg>
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: date_start }">開始日期</b>
          </label>
        </div>

        <div class="text_box has_icon date">
          <label class="text_main">
            <Datepicker
              class="date_picker_fit"
              :class="{ haveVal: date_end }"
              week-start="0"
              locale="zh-TW"
              hideOffsetDates
              autoApply
              showNowButton
              nowButtonLabel="TODAY"
              :clearable="true"
              :enableTimePicker="false"
              :format="format"
              v-model="date_end"
              @update:model-value="searchEvent()"
            >
              <template #input-icon>
                <ShowSvg name="date"></ShowSvg>
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: date_end }">結束日期</b>
          </label>
        </div>
      </div>

      <div class="btn_box listUse">
        <router-link
          v-if="routeLimit.isCreate"
          :to="{ 
            name: 'EmployeeLeaveApply',
            params: {
              companyId: route.params.companyId,
              employeeId: route.params.employeeId,
              gender: route.params.gender,
            },
          }"
          class="btn yellow"
        >
          <img src="@/assets/img/icon/add.svg" />
          新增
        </router-link>
        <router-link
          :to="{
            name: 'EmployeeList',
          }"
          class="btn gray"
        >
          <img src="@/assets/img/icon/turn-back.svg" />
          返回職員帳號列表
        </router-link>
      </div>
    </div>

    <div
      class="table_box scroll"
      :class="{ noDataTable: !data_get?.infos?.length }"
    >
      <table>
        <thead>
          <tr>
            <th class="tc w_100">
              <span>申請時間</span>
            </th>
            <th class="tc w_100">
              <span>假別</span>
            </th>

            <th class="sort w_150 tc">
              <span>
                開始日期
                <SortBtn
                  :situation="
                    param_get.isDesc === false
                      ? '02'
                      : param_get.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'applyStartDate'"
                  :apiSortName="param_get.orderBy"
                  @sortEvent="sortEvent('applyStartDate')"
                ></SortBtn>
              </span>
            </th>

            <th class="sort w_150 tc">
              <span>
                結束日期
                <SortBtn
                  :situation="
                    param_get.isDesc === false
                      ? '02'
                      : param_get.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'applyEndDate'"
                  :apiSortName="param_get.orderBy"
                  @sortEvent="sortEvent('applyEndDate')"
                ></SortBtn>
              </span>
            </th>

            <th class="w_150 tc">
              <span>補請假截止時間</span>
            </th>

            <th class="from_tools">操作</th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="(item, index) in data_get.infos"
            :key="item.leaveApplyRangeId"
          >
            <td data-name="申請時間" class="tc">{{ dayjs(item.effectStartDate).format("YYYY/MM/DD") }}</td>
            <td data-name="假別" class="tc">{{ item.leaveName }}</td>
            <td data-name="開始日期" class="tc c_focus">
              {{ dayjs(item.applyStartDate).format("YYYY/MM/DD HH:mm") }}
            </td>
            <td data-name="結束日期" class="tc">
              {{ dayjs(item.applyEndDate).format("YYYY/MM/DD HH:mm") }}
            </td>
            <td data-name="補請假截止時間" class="tc">{{ dayjs(item.effectEndDate).format("YYYY/MM/DD HH:mm")}}</td>
            <td class="from_tools" :class="`c${amount_list[index]}`">
              <div class="from_tools_box free_amount" ref="free_amount">
                <a
                  v-if="
                    routeLimit?.isDelete &&
                    dayjs().isBefore(dayjs(item.effectEndDate),'minute')
                  "
                  href="javascript:;"
                  class="td_red"
                  @click="deleteEvent(item.leaveApplyRangeId)"
                >
                  <ShowSvg name="remove" />
                  刪除
                </a>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="!data_get?.infos?.length" class="noDataText"></div>

    <Pagination
      v-if="data_get.totalCount > 0"
      :currentPage="param_get.currentPage"
      :pageSize="param_get.pageSize"
      :totalCount="data_get.totalCount"
      @pageChange="pageChange"
      @pageSizeChange="pageSizeChange"
    />
  </div>
</template>
