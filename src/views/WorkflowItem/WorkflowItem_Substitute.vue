<script setup>
import { onMounted, ref, computed, onUnmounted, shallowRef, watch } from "vue";
import { storeToRefs } from "pinia";
import { useRoute, useRouter } from "vue-router";

import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreWorkflowItem } from "@/store/workflowItem";
import { useWorkflowSubstituteStore } from "@/store/workflowItem/substitute";
import { useWorkflowItemWaitCountsStore } from "@/store/workflowItem/waitCounts";

import { routeInfo } from "@/assets/js/common";
import { format, dateFactory } from "@/assets/js/common.js";

import DepartmentSelect from "@/components/GetDepartmentData.vue";
import LightBox from "@/components/LightBox.vue";
import Pagination from "@/components/Pagination.vue";
import ShowSvg from "@/components/ShowSvg.vue";
import UserInformation from "@/components/UserInformation.vue";

import { useField } from "vee-validate";
import * as Yup from "yup";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";

defineProps({ title: String });

const routeLimit = computed(() => {
  return routeInfo.value.find(
    (item) => item.menuName === "WorkflowItem_Substitute"
  );
});

const routeLimitDayOff = computed(() =>
  routeInfo.value.find((item) => item.menuName === "DayOffList")
);

const fromToolsLimit = (type) => {
  let leave = 0;
  if (routeLimit?.value.isUpdate && onWhichPage.value === "unchecked")
    leave += 2;
  if (type) leave += 1;
  return `c${leave}`;
};

const route = useRoute();
const router = useRouter();

// -------
const store_workflowSubstitute = useWorkflowSubstituteStore();
const { param_get, data_get, param_postApprove, param_postReject } =
  storeToRefs(store_workflowSubstitute);
const {
  getWorkflowItemSubstitute,
  postSubstituteApprove,
  postSubstituteReject,
  intParamPostApprove,
  intParamPostReject,
} = store_workflowSubstitute;

const storeWorkflowItemWaitCounts = useWorkflowItemWaitCountsStore();
const { waitCounts: storeWaitCounts } = storeToRefs(storeWorkflowItemWaitCounts);

const count_wait = ref(0);

const sessionParam = JSON.parse(sessionStorage.getItem("param_get"));

onMounted(async () => {
  document.querySelector("body").classList.add("loading");

  if (sessionParam) param_get.value = sessionParam;

  await Promise.all([getDropdownLeaveType(), getWorkflowItemSubstitute()]);

  switch (param_get.value.IsApprove) {
    case null:
      onWhichPage.value = "unchecked";
      break;
    case true:
      onWhichPage.value = "approve";
      break;
    case false:
      onWhichPage.value = "reject";
      break;

    default:
      onWhichPage.value = "unchecked";
      break;
  }

  if (param_get.value.IsApprove === null) {
    count_wait.value = data_get.value.infos.length;
  }

  document.querySelector("body").classList.remove("loading");
});

onUnmounted(async () => {
  // 該事件在跳轉時執行
  const whitelist = ["DayOffView"];
  // 設置白名單，訪問以下的名稱就可以保留搜尋條件
  if (
    whitelist.indexOf(router.options.history.state.current.split("/")[1]) === -1
  ) {
    sessionStorage.removeItem("param_get");
    // 跳轉到非白名單的頁面，移除儲存的搜尋條件
  } else {
    sessionStorage.setItem("param_get", JSON.stringify(param_get.value));
  }
  sessionStorage.removeItem("isReload");
});

// -------
const store = useStoreWorkflowItem();
const { getWorkflowItemWaitParams, resultWorkflowItemWait } =
  storeToRefs(store);

// 下拉選單
const storeDropdown = useStoreDropdowns();
const { resultDropdownLeaveType: dropdown_leaveType } =
  storeToRefs(storeDropdown);
const { actionGetDropdownLeaveTypeAsync: getDropdownLeaveType } = storeDropdown;

const isLoading = ref(false);

const onWhichPage = ref("unchecked");
async function pageRender() {
  checkAllVal.value = false;
  actionIdList.value = [];
  document.querySelector("body").classList.add("loading");
  isLoading.value = true;

  await getWorkflowItemSubstitute();

  if (!data_get.value.status) {
    message_error.value = data_get.value.errorMessage;

    showLightBox.value = true;

    isLoading.value = false;
    document.querySelector("body").classList.remove("loading");
    return;
  }

  if (param_get.value.IsApprove === null) {
    count_wait.value = data_get.value.infos.length;
  }

  isLoading.value = false;
  document.querySelector("body").classList.remove("loading");
}

// tabs change
const papaTabChange = async (isApprove) => {
  onWhichPage.value = isApprove;

  switch (isApprove) {
    case "unchecked":
      param_get.value.IsApprove = null;
      break;
    case "approve":
      param_get.value.IsApprove = true;
      break;
    case "reject":
      param_get.value.IsApprove = false;
      break;

    default:
      param_get.value.IsApprove = null;
      break;
  }

  param_get.value.OrderBy = "";
  param_get.value.IsDesc = true;
  param_get.value.CurrentPage = 1;
  pageRender();
};

// 全選
const actionIdList = ref([]);
const checkAllVal = ref(false);
const checkAll = (event) => {
  actionIdList.value = [];

  if (event.target.checked) {
    data_get.value.infos.forEach((item) => {
      actionIdList.value.push(item.workflowItemDetailId);
    });
  }
};

// vee validate -------
const {
  value: vee_value,
  errorMessage,
  validate,
  resetField,
} = useField("vee_test", Yup.string().required("此為必填欄位"));

// approve/reject
const lightBoxSwitch = ref(false);
const decision = ref("");

const approveClick = async (id) => {
  decision.value = "approve";

  if (Array.isArray(id)) {
    id.forEach((item) =>
      param_postApprove.value.workflowItemDetailId.push(item)
    );
  } else {
    param_postApprove.value.workflowItemDetailId = [id];
  }

  document.querySelector("body").classList.add("loading");
  const { data } = await postSubstituteApprove();
  intParamPostApprove();
  document.querySelector("body").classList.remove("loading");

  if (data.status) {
  } else {
    message_error.value = data.errorMessage;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("loading");
    return;
  }

  lightBoxSwitch.value = true;
};

const approveConfirm = async () => {
  pageRender();
  checkAllVal.value = false;
  lightBoxSwitch.value = false;
};

const rejectClick = (id) => {
  decision.value = "reject";

  if (Array.isArray(id)) {
    id.forEach((item) =>
      param_postReject.value.workflowItemDetailId.push(item)
    );
  } else {
    param_postReject.value.workflowItemDetailId = [id];
  }

  lightBoxSwitch.value = true;
};

const rejectConfirm = async () => {
  // reject remark validate ---
  await validate();
  if (errorMessage.value) return;
  param_postReject.value.rejectRemark = vee_value.value;

  // reject api fetching ---
  document.querySelector("body").classList.add("loading");

  const { data } = await postSubstituteReject();
  intParamPostReject();

  if (data.status) {
  } else {
    message_error.value = data.errorMessage;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("loading");
    return;
  }

  resetField();
  lightBoxSwitch.value = false;
  checkAllVal.value = false;
  pageRender();
};

const rejectClose = () => {
  lightBoxSwitch.value = false;
  resetField();
};

// -------
const searchDateChange = async () => {
  document.querySelector("body").classList.add("loading");
  param_get.value.CurrentPage = 1;

  if (param_get.value.SearchStartDate && param_get.value.SearchEndDate) {
    if (
      new Date(param_get.value.SearchStartDate) >
      new Date(param_get.value.SearchEndDate)
    ) {
      param_get.value.SearchEndDate = null;
    }
  }

  await pageRender();
  document.querySelector("body").classList.remove("loading");
};

const selectChangeEvent = async () => {
  document.querySelector("body").classList.add("loading");
  param_get.value.CurrentPage = 1;

  await pageRender();
  document.querySelector("body").classList.remove("loading");
};

// -------
const dropdownDepartmentList = ref([]);
const departmentNameSelect = ref([null]);
const routerLink = shallowRef({
  switch: false,
  permission: false,
  errorMessage: "",
  showLightBox: false,
});

const getDepartmentTreeData = (data) => {
  dropdownDepartmentList.value = data;
  let i = data.length;
  while (i--) i === 0 ? null : departmentNameSelect.value.push(null);
};

// sort -------
const sort = async (name, event) => {
  document.querySelector("body").classList.add("loading");
  const domClear = () => {
    document.querySelectorAll(".sort").forEach((e) => {
      e.classList.remove("sort_up");
      e.classList.remove("sort_down");
    });
  };

  param_get.value.OrderBy = name;

  if (event.target.classList.contains("sort_down")) {
    domClear();
    event.target.classList.add("sort_up");
    param_get.value.IsDesc = true;
  } else if (event.target.classList.contains("sort_up")) {
    domClear();

    param_get.value.OrderBy = "";
    param_get.value.IsDesc = true;
  } else {
    domClear();
    event.target.classList.add("sort_down");
    param_get.value.IsDesc = false;
  }

  await pageRender(true);
  document.querySelector("body").classList.remove("loading");
};

// pagination
const pageChange = (goToPage) => {
  param_get.value.CurrentPage = goToPage;
  pageRender(true);
};

const pageSizeChange = (pageSize) => {
  param_get.value.PageSize = pageSize;
  param_get.value.CurrentPage = 1;
  pageRender(true);
};

// lightbox -------
const showLightBox = ref(false);
const message_error = ref("");

// 把待簽核數更新給導覽選單
watch(count_wait, (newValue) => {
  storeWaitCounts.value.WorkflowItem_Substitute_waitCount = newValue;
})
</script>


<template>
  <DepartmentSelect
    :companyId="getWorkflowItemWaitParams.companyId"
    @departmentTree="getDepartmentTreeData"
  />
  <LightBox :lightBoxSwitch="routerLink.showLightBox" :small="true">
    <div class="light_remind_text normal">
      <img src="@/assets/img/icon/warning.svg" />
      <p>
        {{ routerLink.errorMessage }}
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
      <a
        v-else
        href="javascript:;"
        class="btn deep l_size long_size"
        @click="routerLink.showLightBox = false"
      >
        關閉
      </a>
    </div>
  </LightBox>

  <LightBox :lightBoxSwitch="lightBoxSwitch" class="small">
    <template v-if="decision === 'approve'">
      <div class="light_remind_text normal">
        <p><img src="@/assets/img/icon/check-mark.svg" /></p>
        <p>簽核同意成功</p>
      </div>
      <div class="btn_box jcc">
        <button class="btn deep l_size long_size" @click="approveConfirm()">
          返回簽核列表
        </button>
      </div>
    </template>

    <template v-else-if="decision === 'reject'">
      <div class="light_remind_text normal">
        <p><img src="@/assets/img/icon/warning.svg" /></p>
        <div class="light_box_title">簽核駁回</div>

        <div class="textarea_box full" :class="{ type_red: errorMessage }">
          <label>
            <textarea
              name="overtimeRemark"
              cols="30"
              rows="10"
              v-model="vee_value"
              maxlength="200"
            />

            <b class="title">駁回理由</b>
            <span class="textCount"> {{ vee_value?.length ?? 0 }} / 200</span>

            <span class="remind_text" v-show="errorMessage">
              {{ errorMessage }}
            </span>
          </label>
        </div>
      </div>
      <div class="btn_box jcc">
        <button class="btn pink l_size" @click="rejectConfirm()">駁回</button>
        <button class="btn gray l_size" @click="rejectClose()">取消</button>
      </div>
    </template>
  </LightBox>

  <LightBox :lightBoxSwitch="showLightBox" :small="true">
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
        @click="(showLightBox = false), (message_error = '')"
      >
        關閉
      </a>
    </div>
  </LightBox>

  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>

    <div class="tabs_box">
      <div class="papa_tab_box">
        <p
          class="papa_tab"
          :class="{ focus: param_get.IsApprove === null }"
          @click="papaTabChange('unchecked')"
        >
          <b>申請單簽核</b>
          <span class="count"> {{ count_wait }} </span>
        </p>

        <p
          class="papa_tab"
          :class="{ focus: param_get.IsApprove === true }"
          @click="papaTabChange('approve')"
        >
          <b>簽核同意</b>
        </p>

        <p
          class="papa_tab"
          :class="{ focus: param_get.IsApprove === false }"
          @click="papaTabChange('reject')"
        >
          <b>簽核駁回</b>
        </p>
      </div>
    </div>

    <div class="tool_box">
      <div class="search_box">
        <div class="text_box has_icon date">
          <label class="text_main">
            <Datepicker
              class="date_picker_fit"
              :class="{ haveVal: param_get.SearchStartDate }"
              week-start="0"
              locale="zh-TW"
              hideOffsetDates
              autoApply
              showNowButton
              nowButtonLabel="TODAY"
              :clearable="true"
              :enableTimePicker="false"
              :format="format"
              v-model="param_get.SearchStartDate"
              @update:model-value="searchDateChange()"
            >
              <template #input-icon>
                <ShowSvg name="date" />
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: param_get.SearchStartDate }"
              >開始時間</b
            >
          </label>
        </div>

        <div class="text_box has_icon date">
          <label class="text_main">
            <Datepicker
              class="date_picker_fit"
              :class="{ haveVal: param_get.SearchEndDate }"
              week-start="0"
              locale="zh-TW"
              hideOffsetDates
              autoApply
              showNowButton
              nowButtonLabel="TODAY"
              :clearable="true"
              :enableTimePicker="false"
              :format="format"
              v-model="param_get.SearchEndDate"
              :minDate="param_get.SearchStartDate"
              @update:model-value="searchDateChange()"
            >
              <template #input-icon>
                <ShowSvg name="date" />
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: param_get.SearchEndDate }"
              >結束時間</b
            >
          </label>
        </div>

        <div class="select_box mobile_50">
          <label class="select_main">
            <select
              required
              @change="selectChangeEvent()"
              v-model="param_get.LeaveType"
            >
              <option :value="null">全部</option>
              <template v-for="item in dropdown_leaveType" :key="item.value">
                <option :value="item.value">
                  {{ item.text }}
                </option>
              </template>
            </select>
            <b class="title">假別</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>
      </div>

      <div
        v-show="
          param_get.IsApprove === null &&
          routeLimit.isUpdate &&
          actionIdList.length
        "
        class="btn_box listUse"
      >
        <Router-link
          to="#"
          class="btn search img_w16"
          @click="approveClick(actionIdList)"
        >
          <ShowSvg name="check" />
          <p>批次同意</p>
        </Router-link>

        <Router-link to="#" class="btn pink" @click="rejectClick(actionIdList)">
          <ShowSvg name="delete" />
          <p>批次駁回</p>
        </Router-link>
      </div>
    </div>

    <div
      class="table_box scroll"
      :class="{ noDataTable: data_get.infos?.length < 1 }"
    >
      <table>
        <thead>
          <tr>
            <th class="w_50" v-show="onWhichPage === 'unchecked'">
              <label class="check_main in_table jcc">
                <input
                  type="checkbox"
                  v-model="checkAllVal"
                  @change="checkAll($event)"
                />
                <b />
              </label>
            </th>
            <th class="sort tc w_120">
              <span>
                申請日期
                <a
                  href="javascript:;"
                  class="sort"
                  @click="sort('applyDate', $event)"
                >
                  <ShowSvg name="sort"></ShowSvg>
                </a>
              </span>
            </th>
            <th class="sort">
              <span> 公司名稱 </span>
            </th>
            <th class="sort w_120 tc">
              <span>
                申請人
                <a
                  href="javascript:;"
                  class="sort"
                  @click="sort('employeeName', $event)"
                >
                  <ShowSvg name="sort"></ShowSvg>
                </a>
              </span>
            </th>
            <th class="sort w_100">
              <span>
                假別
                <a
                  href="javascript:;"
                  class="sort"
                  @click="sort('leaveName', $event)"
                >
                  <ShowSvg name="sort"></ShowSvg>
                </a>
              </span>
            </th>
            <th class="sort tc w_175">
              <span>
                開始時間
                <a
                  href="javascript:;"
                  class="sort"
                  @click="sort('leaveStartDate', $event)"
                >
                  <ShowSvg name="sort"></ShowSvg>
                </a>
              </span>
            </th>
            <th class="sort tc w_175">
              <span>
                結束時間
                <a
                  href="javascript:;"
                  class="sort"
                  @click="sort('leaveEndDate', $event)"
                >
                  <ShowSvg name="sort"></ShowSvg>
                </a>
              </span>
            </th>
            <th v-show="onWhichPage !== 'unchecked'" class="sort tc w_120">
              <span>
                簽核日期
                <a
                  href="javascript:;"
                  class="sort"
                  @click="sort('confirmDate', $event)"
                >
                  <ShowSvg name="sort"></ShowSvg>
                </a>
              </span>
            </th>
            <th v-show="onWhichPage === 'reject'" class="sort">
              <span>
                駁回原因
                <a
                  href="javascript:;"
                  class="sort"
                  @click="sort('rejectRemark', $event)"
                >
                  <ShowSvg name="sort"></ShowSvg>
                </a>
              </span>
            </th>
            <th v-if="fromToolsLimit(routeLimitDayOff?.isRead) !== 'c0'">
              操作
            </th>
          </tr>
        </thead>

        <tbody v-if="!isLoading">
          <tr v-for="item in data_get.infos" :key="item.workflowItemDetailId">
            <!-- {{ item }} -->
            <td v-if="onWhichPage === 'unchecked'" class="tc none_title">
              <label class="check_main in_table jcc">
                <input
                  type="checkbox"
                  :value="item.workflowItemDetailId"
                  v-model="actionIdList"
                />
                <b></b>
              </label>
            </td>
            <td data-name="申請日期" class="tc">
              {{
                `${
                  item.applyDate
                    ? dateFactory.dateFormatWithZero(new Date(item.applyDate))
                    : ""
                }`
              }}
            </td>
            <td data-name="公司名稱" class="keep">
              {{ item.companyName }}
            </td>
            <td data-name="申請人" class="keep tc">
              {{ item.employeeName }}
            </td>
            <td data-name="假別">
              {{ item.leaveName }}
            </td>
            <td data-name="開始時間" class="tc c_main">
              {{
                `${
                  item.leaveStartDate
                    ? dateFactory.dateFormatWithZero(
                        new Date(item.leaveStartDate)
                      )
                    : ""
                } ${
                  item.leaveStartDate
                    ? dateFactory.timeFormatWithZeroDeleteSec(
                        new Date(item.leaveStartDate)
                      )
                    : ""
                }`
              }}
            </td>
            <td data-name="結束時間" class="tc">
              {{
                `${
                  item.leaveEndDate
                    ? dateFactory.dateFormatWithZero(
                        new Date(item.leaveEndDate)
                      )
                    : ""
                } ${
                  item.leaveEndDate
                    ? dateFactory.timeFormatWithZeroDeleteSec(
                        new Date(item.leaveEndDate)
                      )
                    : ""
                }`
              }}
            </td>
            <td
              v-show="onWhichPage !== 'unchecked'"
              data-name="簽核日期"
              class="tc"
            >
              {{ dateFactory.dateFormatWithZero(new Date(item.confirmDate)) }}
            </td>

            <td v-show="onWhichPage === 'reject'" data-name="駁回原因">
              {{ item.rejectRemark }}
            </td>
            <td
              v-if="fromToolsLimit(routeLimitDayOff?.isRead) !== 'c0'"
              class="from_tools"
              :class="fromToolsLimit(routeLimitDayOff?.isRead)"
            >
              <div class="from_tools_box">
                <Router-link
                  :to="{
                    name: 'DayOffView',
                    params: {
                      itemId: item.leaveId ?? 0,
                      fromWorkflow:
                        onWhichPage === 'unchecked'
                          ? item.workflowItemDetailId
                          : -1,
                    },
                  }"
                  v-if="routeLimitDayOff?.isRead"
                  class="td_green"
                >
                  <ShowSvg name="detail"></ShowSvg>
                  檢視
                </Router-link>
                <a
                  v-show="onWhichPage === 'unchecked' && routeLimit.isUpdate"
                  href="javascript:;"
                  class="td_tiffany"
                  @click="approveClick(item.workflowItemDetailId)"
                >
                  <ShowSvg name="check"></ShowSvg>
                  同意
                </a>
                <a
                  v-show="onWhichPage === 'unchecked' && routeLimit.isUpdate"
                  href="javascript:;"
                  class="td_red"
                  @click="rejectClick(item.workflowItemDetailId)"
                >
                  <ShowSvg name="delete"></ShowSvg>
                  駁回
                </a>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p v-if="!data_get.infos?.length" class="noDataText" />

    <Pagination
      v-if="resultWorkflowItemWait.totalCount > 0"
      :currentPage="param_get.CurrentPage"
      :pageSize="param_get.PageSize"
      :totalCount="resultWorkflowItemWait.totalCount"
      @pageChange="pageChange"
      @pageSizeChange="pageSizeChange"
    />
  </div>
</template>
