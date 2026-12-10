<script setup>
import UserInformation from "@/components/UserInformation.vue";
import ShowSvg from "@/components/ShowSvg.vue";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import { routeInfo } from "@/assets/js/common";
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useStoreLeave } from "@/store/leave";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreCompanyLeave } from "@/store/companyLeave";
import { format, dateFactory, resetEvent } from "@/assets/js/common.js";
import LightBox from "@/components/LightBox.vue";
import Pagination from "@/components/Pagination.vue";
import { useRouter, onBeforeRouteLeave } from "vue-router";
import SortBtn from "@/components/SortBtn.vue";

// out title
defineProps({
  title: String,
});

let userData = null;
const store = useStoreLeave();
const storeDropdowns = useStoreDropdowns();
const storeCompanyLeave = useStoreCompanyLeave();
const dropdownLeaveTypeList = ref([]);
const lightBoxSwitch = ref(false);
const router = useRouter();
const date = ref({
  start: "",
  end: "",
});
const remindLightBoxSwitch = ref(false);
const showToolBtnBox = computed(
  () =>
    routeLimit.value.isRead ||
    (store.resultLeave?.infos?.find((item) => item.isDelete) &&
      routeLimit.value.isDelete)
);

// 動態 c${ 1 ~ 4 } class 加入
const free_amount = ref();
const amount_list = ref([]);
function countFreeAmount(refBind, list) {
  refBind?.map((item) => list.push(item.children.length));
}

onBeforeRouteLeave(async(to)=>{
  // 該事件在跳轉時執行
  const whitelist = ["DayOffList", "DayOffAdd", "DayOffView", "DayOffCancel"];
  // 設置白名單，訪問以下的名稱就可以保留搜尋條件
  if (
    whitelist.indexOf(to.name) === -1
  ) {
    // 如果不在白名單，就直接reset
    await resetEvent("dayOff");
  }
});

onMounted(async () => {
  document.querySelector("body").classList.add("loading");
  userData = JSON.parse(localStorage.getItem("erpUserInfo"));
  storeCompanyLeave.getCompanyLeaveParam.isPage = false;
  storeCompanyLeave.getCompanyLeaveParam.companyId = userData.companyId;
  await Promise.all([
    store.actionGetLeaveAsync(),
    storeCompanyLeave.actionGetCompanyLeaveAsync(),
  ]);

  if (store.getLeaveParam.searchDateStart) {
    date.value.start = store.getLeaveParam.searchDateStart;
  }

  if (store.getLeaveParam.searchDateEnd) {
    date.value.end = store.getLeaveParam.searchDateEnd;
  }

  dropdownLeaveTypeList.value = storeCompanyLeave.resultCompanyLeave.infos;
  countFreeAmount(free_amount.value, amount_list.value);

  document.querySelector("body").classList.remove("loading");
});

// 搜尋相關
const searchEvent = async (changePage) => {
  document.querySelector("body").classList.add("loading");
  if (date.value.start && date.value.end) {
    if (date.value.start > date.value.end) {
      date.value.end = null;
    }
  }
  store.getLeaveParam.searchDateStart = date.value.start
    ? format(new Date(date.value.start))
    : "";
  store.getLeaveParam.searchDateEnd = date.value.end
    ? format(new Date(date.value.end))
    : "";
  if (!changePage) {
    store.getLeaveParam.currentPage = 1;
  }

  await store.actionGetLeaveAsync();
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

// 刪除相關
const deleteDataCheck = (target) => {
  lightBoxSwitch.value = true;
  store.deleteLeaveParam.leaveId = target;
};

const deleteData = async () => {
  document.querySelector("body").classList.add("loading");
  await store.actionDeleteLeaveAsync();
  store.resultErrorMessage !== ""
    ? (remindLightBoxSwitch.value = true)
    : await searchEvent();
  lightBoxSwitch.value = false;
  document.querySelector("body").classList.remove("loading");
};

// 分頁相關
const pageChange = (goToPage) => {
  store.getLeaveParam.currentPage = goToPage;
  searchEvent(true);
};

const pageSizeChange = (pageSize) => {
  store.getLeaveParam.pageSize = pageSize;
  store.getLeaveParam.currentPage = 1;
  searchEvent();
};

// routeLimit
const routeLimit = computed(() =>
  routeInfo.value.find((item) => item.menuName === "DayOffList")
);

const sortEvent = async (sortName) => {
  document.querySelector("body").classList.add("loading");
  if (store.getLeaveParam.orderBy === sortName) {
    if (store.getLeaveParam.isDesc) {
      store.getLeaveParam.isDesc = false;
      store.getLeaveParam.orderBy = "";
    } else {
      store.getLeaveParam.isDesc = true;
    }
  } else {
    store.getLeaveParam.orderBy = sortName;
    store.getLeaveParam.isDesc = false;
  }
  await store.actionGetLeaveAsync();
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};
</script>

<template>
  <div class="content_box">
    <UserInformation />
    <LightBox :lightBoxSwitch="lightBoxSwitch" :small="true">
      <div class="light_remind_text">
        <div class="remind_img">
          <img src="@/assets/img/clock/error.svg" class="bg" />
          <img src="@/assets/img/clock/error_in.svg" class="mark" />
        </div>
        是否要取消申請?
      </div>
      <div class="btn_box jcc">
        <a href="javascript:;" class="btn yellow l_size" @click="deleteData"
          >是</a
        >
        <a
          href="javascript:;"
          class="btn gray l_size"
          @click="lightBoxSwitch = false"
        >
          否
        </a>
      </div>
    </LightBox>
    
    <LightBox :lightBoxSwitch="remindLightBoxSwitch" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ store.resultErrorMessage }}
        </p>
      </div>
      <div class="btn_box jcc">
        <a
          href="javascript:;"
          class="btn deep l_size long_size"
          @click="remindLightBoxSwitch = false"
        >
          關閉
        </a>
      </div>
    </LightBox>
    <p class="out_title">{{ title }}</p>
    <div class="tool_box many_box">
      <div class="search_box">
        <div class="text_box has_icon date">
          <label class="text_main">
            <Datepicker
              class="date_picker_fit"
              :class="{ haveVal: date.start }"
              week-start="0"
              locale="zh-TW"
              hideOffsetDates
              autoApply
              showNowButton
              nowButtonLabel="TODAY"
              :clearable="true"
              :enableTimePicker="false"
              :format="format"
              v-model="date.start"
              @update:model-value="searchEvent"
            >
              <template #input-icon>
                <ShowSvg name="date" />
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: date.start }">開始時間</b>
          </label>
        </div>

        <div class="text_box has_icon date">
          <label class="text_main">
            <Datepicker
              class="date_picker_fit"
              :class="{ haveVal: date.end }"
              week-start="0"
              locale="zh-TW"
              hideOffsetDates
              autoApply
              showNowButton
              nowButtonLabel="TODAY"
              :clearable="true"
              :enableTimePicker="false"
              :format="format"
              v-model="date.end"
              :minDate="date.start"
              @update:model-value="searchEvent"
            >
              <template #input-icon>
                <ShowSvg name="date" />
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: date.end }">結束時間</b>
          </label>
        </div>

        <div class="select_box">
          <label class="select_main">
            <select
              required
              v-model="store.getLeaveParam.companyLeaveId"
              @change="searchEvent"
            >
              <!-- <option value="" disabled>假別</option> -->
              <option :value="null">全部</option>
              <template v-for="(item, id) in dropdownLeaveTypeList" :key="id">
                <option :value="item.companyLeaveId">
                  {{ item.leaveName }}
                </option>
              </template>
            </select>
            <b class="title">假別</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>

        <div class="select_box mobile_50">
          <label class="select_main">
            <select
              required
              v-model="store.getLeaveParam.isComfirm"
              @change="searchEvent"
            >
              <!-- <option value="" disabled>簽核狀態</option> -->
              <option :value="null">全部</option>
              <option :value="false">簽核中</option>
              <option :value="true">簽核完成</option>
            </select>
            <b class="title">簽核狀態</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>

        <div class="select_box mobile_50">
          <label class="select_main">
            <select
              required
              v-model="store.getLeaveParam.isApprove"
              @change="searchEvent"
            >
              <!-- <option value="" disabled>簽核結果</option> -->
              <option :value="null">全部</option>
              <option :value="true">同意</option>
              <option :value="false">駁回</option>
            </select>
            <b class="title">簽核結果</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>

        <!-- <a href="javascript:;" class="btn search" @click="searchEvent">
          <img src="@/assets/img/icon/search.svg" />
          搜尋
        </a> -->
      </div>

      <div class="btn_box listUse">
        <router-link
          v-if="routeLimit.isCreate"
          :to="{ name: 'DayOffAdd' }"
          class="btn yellow"
        >
          <img src="@/assets/img/icon/add.svg" />
          新增
        </router-link>
        <!-- <a v-if="routeLimit.isExport" href="javascript:;" class="btn green">
          <img src="@/assets/img/icon/export.svg" />
          匯出
        </a> -->
      </div>
    </div>

    <div
      class="table_box scroll"
      :class="{ noDataTable: store.resultLeave.infos?.length == 0 }"
    >
      <table>
        <thead>
          <tr>
            <th class="sort w_200">
              <span>
                申請假別
                <SortBtn
                  :situation="
                    store.getLeaveParam.isDesc === false
                      ? '02'
                      : store.getLeaveParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'leaveTypeName'"
                  :apiSortName="store.getLeaveParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>

            <th class="sort w_200 tc">
              <span>
                開始時間
                <SortBtn
                  :situation="
                    store.getLeaveParam.isDesc === false
                      ? '02'
                      : store.getLeaveParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'leaveStartDate'"
                  :apiSortName="store.getLeaveParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort w_200 tc">
              <span>
                結束時間
                <SortBtn
                  :situation="
                    store.getLeaveParam.isDesc === false
                      ? '02'
                      : store.getLeaveParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'leaveEndDate'"
                  :apiSortName="store.getLeaveParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort w_100 tc">
              <span>
                合計時數
                <SortBtn
                  :situation="
                    store.getLeaveParam.isDesc === false
                      ? '02'
                      : store.getLeaveParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'leaveHours'"
                  :apiSortName="store.getLeaveParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort w_120">
              <span>
                代理人
                <SortBtn
                  :situation="
                    store.getLeaveParam.isDesc === false
                      ? '02'
                      : store.getLeaveParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'agentEmployeeName'"
                  :apiSortName="store.getLeaveParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="min_w_200">
              <span> 申請說明 </span>
            </th>
            <th class="sort w_100">
              <span>
                簽核狀態
                <SortBtn
                  :situation="
                    store.getLeaveParam.isDesc === false
                      ? '02'
                      : store.getLeaveParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'isComfirm'"
                  :apiSortName="store.getLeaveParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort w_100">
              <span>
                簽核結果
                <SortBtn
                  :situation="
                    store.getLeaveParam.isDesc === false
                      ? '02'
                      : store.getLeaveParam.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'isApprove'"
                  :apiSortName="store.getLeaveParam.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th v-if="showToolBtnBox">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, id) in store.resultLeave.infos" :key="id">
            <td data-name="申請假別">{{ item.leaveTypeName }}</td>
            <td data-name="開始時間" class="tc c_main">
              {{
                `${dateFactory.dateFormatWithZero(
                  new Date(item.leaveStartDate)
                )} ${dateFactory.timeFormatWithZeroDeleteSec(
                  new Date(item.leaveStartDate)
                )}`
              }}
            </td>
            <td data-name="結束時間" class="tc">
              {{
                `${dateFactory.dateFormatWithZero(
                  new Date(item.leaveEndDate)
                )} ${dateFactory.timeFormatWithZeroDeleteSec(
                  new Date(item.leaveEndDate)
                )}`
              }}
            </td>
            <td data-name="合計時數" class="tc">{{ item.leaveHours }}</td>
            <td data-name="代理人">{{ item.agentEmployeeName }}</td>
            <td data-name="申請說明">{{ item.leaveRemark }}</td>
            <td data-name="簽核狀態">{{ item.isComfirm }}</td>
            <td
              data-name="簽核結果"
              :class="item.isApprove === '同意' ? 'c_main' : 'c_out'"
            >
              {{ item.isApprove }}
            </td>
            <td
              class="from_tools"
              v-if="showToolBtnBox"
              :class="`c${amount_list[id]}`"
            >
              <div class="from_tools_box free_amount" ref="free_amount">
                <router-link
                  :to="{
                    name: 'DayOffView',
                    params: {
                      itemId: item.leaveId,
                    },
                  }"
                  v-if="routeLimit?.isRead"
                  class="td_green"
                >
                  <ShowSvg name="detail"></ShowSvg>
                  檢視
                </router-link>
                <router-link
                  v-if="
                    item.isCancel === false &&
                    item.workflowCancelId !== null &&
                    routeLimit?.isRead
                  "
                  :to="{
                    name: 'DayOffCancelView',
                    params: {
                      itemId: item.leaveId,
                      cancelId: item.workflowCancelId ?? 0,
                    },
                  }"
                  class="td_green"
                >
                  <ShowSvg name="detail"></ShowSvg>
                  註銷檢視
                </router-link>
                <router-link
                  v-if="
                    item.isCancel === true && item.workflowCancelId === null
                  "
                  :to="{
                    name: 'DayOffCancel',
                    params: {
                      itemId: item.leaveId,
                      cancelId: item.workflowItemId ?? 0,
                    },
                  }"
                  class="td_org"
                >
                  <ShowSvg name="cancel"></ShowSvg>
                  註銷
                </router-link>
                <a
                  v-if="item.isDelete == true && routeLimit?.isDelete"
                  href="javascript:;"
                  class="td_red"
                  @click="deleteDataCheck(item.leaveId)"
                >
                  <ShowSvg name="remove" />
                  取消申請
                </a>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-if="store.resultLeave.infos?.length === 0" class="noDataText"></div>
    <Pagination
      v-if="store.resultLeave.totalCount > 0"
      :currentPage="store.getLeaveParam.currentPage"
      :pageSize="store.getLeaveParam.pageSize"
      :totalCount="store.resultLeave.totalCount"
      @pageChange="pageChange"
      @pageSizeChange="pageSizeChange"
    />
  </div>
</template>
<!-- 
<style lang="scss" scoped>
@use "@/assets/scss/parameter" as *;

.datePicker {
  position: relative;
  &.haveVal {
    :deep(.dp__input_icon) {
      display: none;
    }
  }

  :deep(.dp__input_wrap) {
    &:focus {
      border-color: unset;
    }
  }

  :deep(.dp__input) {
    padding: 0.75rem 2rem 0.75rem 1.25rem;
    border: 2px solid $C_GRAY_D1;
    border-radius: 0.5rem;
    font-family: inherit;

    &:focus {
      color: unset;
      border-color: C_GRAY_D1;
      border-width: 2px;
    }

    &:hover {
      border-color: $C_GRAY_D1;
    }
  }

  :deep(.dp__input_icon) {
    left: auto;
    right: 1rem;
    display: flex;
    width: 1.125rem;
    height: 1.125rem;
    color: rgba($C_MAIN_FONT, 0.6);
  }
}
</style> -->
