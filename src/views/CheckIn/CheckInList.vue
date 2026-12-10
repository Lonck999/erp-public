<script setup>
import ShowSvg from "@/components/ShowSvg.vue";
import UserInformation from "@/components/UserInformation.vue";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreCheckIn } from "@/store/checkIn";
import { storeToRefs } from "pinia";
import { onMounted, ref, onUnmounted } from "vue";
import { computed } from "@vue/reactivity";
import LightBox from "@/components/LightBox.vue";
import Pagination from "@/components/Pagination.vue";
import { routeInfo, resetEvent } from "@/assets/js/common";
import { useRouter, onBeforeRouteLeave } from "vue-router";
import dayjs from "dayjs";
import SortBtn from "@/components/SortBtn.vue";

// out title
defineProps({
  title: String,
});

// route limit
const routeLimit = computed(() =>
  routeInfo.value.find((item) => item.menuName === "CheckInList")
);

const router = useRouter();

// store clocktime
const store = useStoreCheckIn();
const { param_clockTime: param, getterClockTime } = storeToRefs(store);
const { getClocktimeAsync, deleteClocktimeAsync } = store;

// store dropdown
const commonStore = useStoreDropdowns();
const {
  getResultDropdownCompany: companyDropdown,
  resultErrorMessage: resultErrorMessage,
} = storeToRefs(commonStore);
const { actionGetDropdownCompanyAsync: getCompanyDropdown } = commonStore;

// 動態 c${ 1 ~ 4 } class 加入
const free_amount = ref();
const amount_list = ref([]);
function countFreeAmount(refBind, list) {
  refBind?.map((item) => list.push(item.children.length));
}

// onUnmounted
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

// onMounted
onMounted(async () => {
  document.querySelector("body").classList.add("loading");
  await getCompanyDropdown();
  if (commonStore.getResultDropdownCompany.infos.length === 0) {
    routerLink.value.switch = true;
    routerLink.value.permission = routeInfo.value.find(
      (item) => item.menuName === "CompanyList"
    )?.isCreate;
    remindLightBoxSwitch.value = true;
    commonStore.resultErrorMessage = "查無公司資料，請先新增";
    document.querySelector("body").classList.remove("loading");
    return;
  }
  // param.value.companyId = companyDropdown.value.infos[0].value;
  if (param.value.companyId === null) {
    param.value.companyId = JSON.parse(
      localStorage.getItem("erpUserInfo")
    ).companyId;
  }

  await getClocktimeAsync();
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
});

// delete function => 啟用/停用
const lightBoxSwitch = ref(false);
const deleteClockId = ref();
const deleteErrorMsg = ref();
const deleteBtn = async (clocktimeId) => {
  document.querySelector("body").classList.add("loading");
  deleteClockId.value = clocktimeId;
  const { data } = await deleteClocktimeAsync(clocktimeId);

  if (!data.status) {
    lightBoxSwitch.value = true;
    deleteErrorMsg.value = data.errorMessage;
  }
  document.querySelector("body").classList.remove("loading");
};

const deleteErrorBlock = async () => {
  lightBoxSwitch.value = false;
  const targetClock = getterClockTime.value.infos.find(
    (item) => item.clocktimeId === deleteClockId.value
  );

  targetClock.status = !targetClock.status;
};

// pagination
const pageChange = async (goToPage) => {
  document.querySelector("body").classList.add("loading");
  param.value.currentPage = goToPage;
  await getClocktimeAsync();
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

const pageSizeChange = async (pageSize) => {
  document.querySelector("body").classList.add("loading");
  param.value.pageSize = pageSize;
  param.value.currentPage = 1;
  await getClocktimeAsync();
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

const search = async () => {
  document.querySelector("body").classList.add("loading");
  param.value.currentPage = 1;
  await getClocktimeAsync();
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

//remindLightBox
const remindLightBoxSwitch = ref(false);
const routerLink = ref({ switch: false, permission: false });

const sortEvent = async (sortName) => {
  document.querySelector("body").classList.add("loading");
  if (param.value.orderBy === sortName) {
    if (param.value.isDesc) {
      param.value.isDesc = false;
      param.value.orderBy = "";
    } else {
      param.value.isDesc = true;
    }
  } else {
    param.value.orderBy = sortName;
    param.value.isDesc = false;
  }
  await getClocktimeAsync();
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};
</script>

<template>
  <div class="content_box">
    <UserInformation />
    <LightBox :lightBoxSwitch="lightBoxSwitch" small>
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ deleteErrorMsg }}
        </p>
      </div>
      <div class="btn_box jcc">
        <a
          href="javascript:;"
          class="btn deep l_size long_size"
          @click="deleteErrorBlock()"
        >
          關閉
        </a>
      </div>
    </LightBox>
    <LightBox :lightBoxSwitch="remindLightBoxSwitch" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ commonStore.resultErrorMessage }}
        </p>
      </div>
      <div class="btn_box jcc">
        <Router-link
          v-if="routerLink.switch"
          :to="{ name: routerLink.permission ? 'CompanyList' : 'Index' }"
          class="btn deep l_size long_size"
        >
          {{ routerLink.permission ? "前往公司資訊管理" : "返回首頁" }}
        </Router-link>
      </div>
    </LightBox>

    <p class="out_title">{{ title }}</p>
    <div class="tool_box">
      <div class="search_box">
        <div class="select_box mobile_50">
          <label class="select_main">
            <select required v-model="param.companyId" @change="search">
              <!-- <option value="" disabled>公司名稱</option> -->
              <template
                v-for="company in companyDropdown.infos"
                :key="company.value"
              >
                <option :value="company.value">{{ company.text }}</option>
              </template>
            </select>
            <b class="title">公司名稱</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>

        <div class="text_box mobile_50">
          <label class="text_main">
            <input type="text" required v-model.trim="param.keyword" />
            <b class="title">請輸入關鍵字</b>
          </label>
        </div>

        <a href="javascript:;" class="btn search" @click="search">
          <img src="@/assets/img/icon/search.svg" />
          搜尋
        </a>
      </div>

      <div v-if="routeLimit.isCreate" class="btn_box listUse">
        <Router-link :to="{ name: 'CheckInAdd' }" class="btn yellow">
          <img src="@/assets/img/icon/add.svg" />
          新增
        </Router-link>
      </div>
    </div>

    <div class="table_box" :class="{ noDataTable: getterClockTime.infos == 0 }">
      <table>
        <thead>
          <tr>
            <th class="sort">
              <span>
                規則名稱
                <SortBtn
                  :situation="
                    param.isDesc === false
                      ? '02'
                      : param.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'clocktimeName'"
                  :apiSortName="param.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort">
              <span>
                上班類型
                <SortBtn
                  :situation="
                    param.isDesc === false
                      ? '02'
                      : param.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'workTypeName'"
                  :apiSortName="param.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort">
              <span>
                上班時間
                <SortBtn
                  :situation="
                    param.isDesc === false
                      ? '02'
                      : param.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'shiftStart'"
                  :apiSortName="param.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort">
              <span>
                狀態
                <SortBtn
                  :situation="
                    param.isDesc === false
                      ? '02'
                      : param.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'status'"
                  :apiSortName="param.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="from_tools">
              <span>操作</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <template
            v-for="(data, index) in getterClockTime.infos"
            :key="data.clocktimeId"
          >
            <tr>
              <td data-name="規則名稱">{{ data.clocktimeName }}</td>
              <td data-name="上班類型">{{ data.workTypeName }}</td>
              <td data-name="上班時間">
                <template v-if="data.workType === '01'">
                  {{ data.shiftStart }} ~ {{ data.shiftEnd }}
                </template>
              </td>
              <td data-name="狀態">
                <label class="switch_type">
                  <input
                    type="checkbox"
                    v-model="data.status"
                    @change="deleteBtn(data.clocktimeId)"
                  />
                  <b><span></span></b>
                </label>
              </td>
              <td class="from_tools" :class="`c${amount_list[index]}`">
                <div class="from_tools_box free_amount" ref="free_amount">
                  <Router-link
                    v-if="routeLimit.isRead"
                    :to="{
                      name: 'CheckInView',
                      params: {
                        companyId: data.companyId,
                        clocktimeId: data.clocktimeId,
                        clocktimeHistoryId: data.clocktimeHistoryId,
                      },
                    }"
                    class="td_green"
                  >
                    <ShowSvg name="detail"></ShowSvg>
                    檢視
                  </Router-link>
                  <Router-link
                    v-if="
                      routeLimit.isUpdate &&
                      dayjs().isBefore(`${data.effectDate}`)
                    "
                    :to="{
                      name: 'CheckInEdit',
                      params: {
                        companyId: data.companyId,
                        clocktimeId: data.clocktimeId,
                        clocktimeHistoryId: data.clocktimeHistoryId,
                      },
                    }"
                    class="td_brown"
                  >
                    <ShowSvg name="edit"></ShowSvg>
                    編輯
                  </Router-link>
                  <Router-link
                    v-if="routeLimit.isRead"
                    :to="{
                      name: 'CheckInHistoryList',
                      params: {
                        companyId: data.companyId,
                        clocktimeId: data.clocktimeId,
                      },
                    }"
                    class="td_red"
                  >
                    <ShowSvg name="calendar"></ShowSvg>
                    歷程
                  </Router-link>
                  <Router-link
                    v-if="routeLimit.isUpdate"
                    :to="{
                      name: 'CheckInEmployeeEdit',
                      params: {
                        companyId: data.companyId,
                        clocktimeId: data.clocktimeId,
                      },
                    }"
                    class="td_blue"
                  >
                    <ShowSvg name="vacation"></ShowSvg>
                    成員
                  </Router-link>
                  <!-- <router-link
                    v-if="data.arrangeShift"
                    to="#"
                    class="td_purple"
                  >
                    <ShowSvg name="appointment"></ShowSvg>
                    班表
                  </router-link> -->
                </div>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <div v-if="getterClockTime.infos == 0" class="noDataText"></div>

    <Pagination
      v-if="getterClockTime.totalCount > 0"
      :currentPage="param.currentPage"
      :pageSize="param.pageSize"
      :totalCount="getterClockTime.totalCount"
      @pageChange="pageChange"
      @pageSizeChange="pageSizeChange"
    />
  </div>
</template>

<style lang="scss" scoped>
.clock {
  display: flex;
  gap: 1.5rem;
}
</style>
