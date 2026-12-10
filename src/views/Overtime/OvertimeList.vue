<script setup>
import UserInformation from "@/components/UserInformation.vue";
import ShowSvg from "@/components/ShowSvg.vue";
import { useStoreOverTime } from "@/store/overtime";
import { routeInfo, resetEvent } from "@/assets/js/common";

// 3rd plugin
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import { onMounted, onUnmounted, ref, computed } from "vue";
import { storeToRefs } from "pinia";
import { useStoreDropdowns } from "@/store/dropdowns";
import Pagination from "@/components/Pagination.vue";
import LightBox from "@/components/LightBox.vue";
import dayjs from "dayjs";
import { useRouter, onBeforeRouteLeave } from "vue-router";
import SortBtn from "@/components/SortBtn.vue";

defineProps({
  title: String,
});

// route limit
const routeLimit = computed(() =>
  routeInfo.value.find((item) => item.menuName === "OvertimeList")
);

// common store
const storeDropdown = useStoreDropdowns();
const { resultDropdownWorkOvertime: data_overtimeDropdown } =
  storeToRefs(storeDropdown);
const { actionGetDropdownWorkOvertimePayMethodAsync: getOvertimeDropdown } =
  storeDropdown;

// main store
const store = useStoreOverTime();
const router = useRouter();
const { param_workOvertime, data_workOvertime } = storeToRefs(store);
const { getWorkOvertime, deleteWorkOvertime } = store;
const showToolBtnBox = computed(
  () =>
    routeLimit.value.isRead ||
    (store.data_workOvertime?.infos?.find((item) => item.isDelete) &&
      routeLimit.value.isDelete)
);

// 動態 c${ 1 ~ 4 } class 加入
const free_amount = ref();
const amount_list = ref([]);
function countFreeAmount(refBind, list) {
  refBind?.map((item) => list.push(item.children.length));
}

onMounted(async () => {
  document.querySelector("body").classList.add("loading");
  if (param_workOvertime.value.searchDateStart) {
    DateTimeStart.value = param_workOvertime.value.searchDateStart;
  }

  if (param_workOvertime.value.searchDateEnd) {
    DateTimeEnd.value = param_workOvertime.value.searchDateEnd;
  }
  await Promise.all([getWorkOvertime(), getOvertimeDropdown()]);
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
});

onBeforeRouteLeave(async(to)=>{
  // 該事件在跳轉時執行
  const whitelist = [
    "OvertimeList",
    "OvertimeAdd",
    "OvertimeView",
    "OvertimeCancel",
  ];
  // 設置白名單，訪問以下的名稱就可以保留搜尋條件
  if (
    whitelist.indexOf(to.name) === -1
  ) {
    // 如果不在白名單，就直接reset
    await resetEvent("overtime");
  }
});

// pagination
const pageChange = async (goToPage) => {
  document.querySelector("body").classList.add("loading");
  param_workOvertime.value.currentPage = goToPage;
  await getWorkOvertime();
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

const pageSizeChange = async (pageSize) => {
  document.querySelector("body").classList.add("loading");
  param_workOvertime.value.pageSize = pageSize;
  param_workOvertime.value.currentPage = 1;
  await getWorkOvertime();
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

const DateTimeStart = ref();
const DateTimeEnd = ref();

const format = (date) => {
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();

  return `${year}/${month}/${day}`;
};

const searchClick = async () => {
  document.querySelector("body").classList.add("loading");
  if (DateTimeStart.value && DateTimeEnd.value) {
    if (DateTimeStart.value > DateTimeEnd.value) {
      DateTimeEnd.value = null;
    }
  }

  // 日期格式轉換，不直接在套件上的參考值做轉換，會影響套件判斷
  param_workOvertime.value.searchDateStart = DateTimeStart.value
    ? dayjs(DateTimeStart.value).format("YYYY/MM/DD")
    : null;

  param_workOvertime.value.searchDateEnd = DateTimeEnd.value
    ? dayjs(DateTimeEnd.value).format("YYYY/MM/DD")
    : null;
  param_workOvertime.value.currentPage = 1;
  await getWorkOvertime();
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

// sort
const sortEvent = async (sortName) => {
  document.querySelector("body").classList.add("loading");
  if (param_workOvertime.value.orderBy === sortName) {
    if (param_workOvertime.value.isDesc) {
      param_workOvertime.value.isDesc = false;
      param_workOvertime.value.orderBy = "";
    } else {
      param_workOvertime.value.isDesc = true;
    }
  } else {
    param_workOvertime.value.orderBy = sortName;
    param_workOvertime.value.isDesc = false;
  }
  await getWorkOvertime();
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};

// delete
const lightBoxSwitch = ref(false);
const deleteWorkOvertimeId = ref();
const deleteBtn = (workOvertimeId) => {
  deleteWorkOvertimeId.value = workOvertimeId;
  lightBoxSwitch.value = true;
};

const deleteConfirm = async () => {
  document.querySelector("body").classList.add("loading");
  await deleteWorkOvertime(deleteWorkOvertimeId.value);
  lightBoxSwitch.value = false;
  await getWorkOvertime();
  amount_list.value = [];
  countFreeAmount(free_amount.value, amount_list.value);
  document.querySelector("body").classList.remove("loading");
};
</script>

<template>
  <LightBox :lightBoxSwitch="lightBoxSwitch" small>
    <div class="light_remind_text">
      <div class="remind_img">
        <img src="@/assets/img/clock/error.svg" class="bg" />
        <img src="@/assets/img/clock/error_in.svg" class="mark" />
      </div>
      是否要取消申請?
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

    <p class="out_title">{{ title }}</p>
    <div class="tool_box">
      <div class="search_box">
        <div class="text_box date">
          <label class="text_main">
            <Datepicker
              class="date_picker_fit"
              :class="{ haveVal: DateTimeStart }"
              week-start="0"
              locale="zh-TW"
              hideOffsetDates
              autoApply
              showNowButton
              nowButtonLabel="TODAY"
              preventMinMaxNavigation
              :clearable="true"
              :enableTimePicker="false"
              :format="format"
              v-model="DateTimeStart"
              @update:model-value="searchClick"
            >
              <template #input-icon>
                <ShowSvg name="date2" />
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: DateTimeStart }">開始時間</b>
          </label>
        </div>

        <div class="text_box date">
          <label class="text_main">
            <Datepicker
              class="date_picker_fit"
              :class="{ haveVal: DateTimeEnd }"
              week-start="0"
              locale="zh-TW"
              hideOffsetDates
              autoApply
              showNowButton
              nowButtonLabel="TODAY"
              preventMinMaxNavigation
              :clearable="true"
              :enableTimePicker="false"
              :format="format"
              :minDate="DateTimeStart"
              v-model="DateTimeEnd"
              @update:model-value="searchClick"
            >
              <template #input-icon>
                <ShowSvg name="date2" />
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: DateTimeEnd }">結束時間</b>
          </label>
        </div>

        <div class="select_box">
          <label class="select_main">
            <select
              required
              v-model="param_workOvertime.payMethod"
              @change="searchClick()"
            >
              <!-- <option value="" disabled>加班給付</option> -->
              <option :value="null">全部</option>
              <template
                v-for="option in data_overtimeDropdown?.infos"
                :key="option.value"
              >
                <option :value="option.value">{{ option.text }}</option>
              </template>
            </select>
            <b class="title">加班給付</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>

        <div class="select_box mobile_50">
          <label class="select_main">
            <select
              required
              v-model="param_workOvertime.isConfirm"
              @change="searchClick()"
            >
              <option :value="null">全部</option>
              <option :value="false">簽核中</option>
              <option :value="true">簽核結束</option>
            </select>
            <b class="title">簽核狀態</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>

        <div class="select_box mobile_50">
          <label class="select_main">
            <select
              required
              v-model="param_workOvertime.isApprove"
              @change="searchClick()"
            >
              <option :value="null">全部</option>
              <option :value="true">同意</option>
              <option :value="false">不同意</option>
            </select>
            <b class="title">簽核結果</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>

        <!-- <a href="javascript:;" class="btn search" @click="searchClick()">
          <img src="@/assets/img/icon/search.svg" />
          搜尋
        </a> -->
      </div>

      <div class="btn_box listUse">
        <router-link
          v-if="routeLimit.isCreate"
          :to="{ name: 'OvertimeAdd' }"
          class="btn yellow"
        >
          <img src="@/assets/img/icon/add.svg" />
          新增
        </router-link>
      </div>
    </div>

    <div
      class="table_box scroll"
      :class="{ noDataTable: data_workOvertime.infos == 0 }"
    >
      <table>
        <thead>
          <tr>
            <th class="sort w_150">
              <span>
                加班給付
                <SortBtn
                  :situation="
                    param_workOvertime.isDesc === false
                      ? '02'
                      : param_workOvertime.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'payMethodName'"
                  :apiSortName="param_workOvertime.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort w_200 tc">
              <span>
                開始時間
                <SortBtn
                  :situation="
                    param_workOvertime.isDesc === false
                      ? '02'
                      : param_workOvertime.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'workOvertimeStartDate'"
                  :apiSortName="param_workOvertime.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort w_200 tc">
              <span>
                結束時間
                <SortBtn
                  :situation="
                    param_workOvertime.isDesc === false
                      ? '02'
                      : param_workOvertime.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'workOvertimeEndDate'"
                  :apiSortName="param_workOvertime.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort tc w_80">
              <span>
                加班時數
                <SortBtn
                  :situation="
                    param_workOvertime.isDesc === false
                      ? '02'
                      : param_workOvertime.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'workOvertimeHours'"
                  :apiSortName="param_workOvertime.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="min_w_200">
              <span> 申請說明 </span>
            </th>
            <th class="sort w_150 tc">
              <span>
                簽核狀態
                <SortBtn
                  :situation="
                    param_workOvertime.isDesc === false
                      ? '02'
                      : param_workOvertime.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'isComfirm'"
                  :apiSortName="param_workOvertime.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th class="sort w_200 tc">
              <span>
                簽核結果
                <SortBtn
                  :situation="
                    param_workOvertime.isDesc === false
                      ? '02'
                      : param_workOvertime.isDesc === true
                      ? '01'
                      : '00'
                  "
                  :sortName="'isApprove'"
                  :apiSortName="param_workOvertime.orderBy"
                  @sortEvent="sortEvent"
                ></SortBtn>
              </span>
            </th>
            <th v-if="showToolBtnBox"><span> 操作 </span></th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(item, id) in data_workOvertime.infos"
            :key="item.workOvertimeId"
          >
            <td data-name="加班給付">{{ item.payMethodName }}</td>
            <td data-name="開始時間" class="tc nowrap">
              <p class="c_main">{{ item.workOvertimeStartDate }}</p>
            </td>
            <td data-name="結束時間" class="tc nowrap">
              <p>{{ item.workOvertimeEndDate }}</p>
            </td>
            <td data-name="加班時數" class="tc">
              {{ item.workOvertimeHours }}
            </td>
            <td data-name="申請說明">{{ item.workOvertimeRemark }}</td>
            <td
              data-name="簽核狀態"
              class="tc"
              :class="{ c_font_href: item.isComfirm === '簽核中' }"
            >
              {{ item.isComfirm }}
            </td>
            <td
              data-name="簽核結果"
              class="tc"
              :class="item.isApprove === '同意' ? 'c_green' : 'c_red'"
            >
              <p>
                <template v-if="item.isApprove">{{ item.isApprove }}</template>
                <template v-else>-</template>
              </p>
              <p v-if="item.rejectRemark" class="mt_0d1rem">
                {{ item.rejectRemark }}
              </p>
            </td>
            <td
              class="from_tools"
              v-if="showToolBtnBox"
              :class="`c${amount_list[id]}`"
            >
              <div class="from_tools_box free_amount" ref="free_amount">
                <router-link
                  :to="{
                    name: 'OvertimeView',
                    params: {
                      itemId: item.workOvertimeId,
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
                    name: 'OvertimeCancelView',
                    params: {
                      itemId: item.workOvertimeId,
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
                    name: 'OvertimeCancel',
                    params: {
                      itemId: item.workOvertimeId,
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
                  @click="deleteBtn(item.workOvertimeId)"
                >
                  <ShowSvg name="remove"></ShowSvg>
                  取消申請
                </a>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="data_workOvertime.infos == 0" class="noDataText"></div>
    <Pagination
      v-if="data_workOvertime.totalCount > 0"
      :currentPage="param_workOvertime.currentPage"
      :pageSize="param_workOvertime.pageSize"
      :totalCount="data_workOvertime.totalCount"
      @pageChange="pageChange"
      @pageSizeChange="pageSizeChange"
    />
  </div>
</template>

<style lang="scss" scoped></style>
