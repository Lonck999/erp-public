<script setup>
import { onMounted, ref, computed, onUnmounted, shallowRef, watch } from "vue";
import { storeToRefs } from "pinia";
import { onBeforeRouteLeave, useRoute, useRouter } from "vue-router";

import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreWorkflowItem } from "@/store/workflowItem";
import { useWorkflowSubstituteStore } from "@/store/workflowItem/substitute";
import { useWorkflowItemWaitCountsStore } from "@/store/workflowItem/waitCounts";
import { useCarRentStore } from "@/store/rent/rent_car";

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
import { useWorkflowRentStore } from "@/store/workflowItem/rent";
import dayjs from "dayjs";

defineProps({ title: String });

const routeLimit = computed(() => {
  return routeInfo.value.find((item) => item.menuName === "WorkflowItem_Rent");
});

const route = useRoute();
const router = useRouter();

// -------
const store_dropdown = useStoreDropdowns();
const { dropdown_rentWorkflowType, dropdown_carForSetCar, resultDropdownCarForSetCar } = storeToRefs(store_dropdown);
const { getDropdownRentWorkflowType, getDropDownCarForSetCar } = store_dropdown;

const store_workflowRent = useWorkflowRentStore();
const { param_get, data_get, param_postApprove, param_postReject } =
  storeToRefs(store_workflowRent);
const {
  getWorkflowItemRent,
  intParamGet,
  intParamPostApprove,
  intParamPostReject,
  postRentApprove,
  postRentReject,
} = store_workflowRent;

const store_rentCar = useCarRentStore();
const { param_post_setCar, param_get_overlapCar } = storeToRefs(store_rentCar);
const { postRentCarApplySetCar, getOverlapRentCarApplys, intParamPostSetCar, intParamPostOverlapCar } = store_rentCar;

const count_wait = ref(0);

const sessionParam = JSON.parse(sessionStorage.getItem("paramGet_workflowItem_rent"));

onMounted(async () => {
  document.querySelector("body").classList.add("loading");

  if (sessionParam) param_get.value = sessionParam;
  await Promise.all([getWorkflowItemRent(), getDropdownRentWorkflowType()]);

  switch (param_get.value?.IsApprove) {
    case null:
      onWhichPage.value = "unchecked"
      break;
    case true:
      onWhichPage.value = "approve"
      break;
    case false:
      onWhichPage.value = "reject"
      break;
    default:
      onWhichPage.value = "unchecked"
      break;
  }
  if (param_get.value.IsApprove === null || "") {
    count_wait.value = data_get.value.infos.length;
  }

  document.querySelector("body").classList.remove("loading");
});

onUnmounted(async () => {
  sessionStorage.removeItem("isReload");
  intParamGet();
});

onBeforeRouteLeave((to, form) => {
  const whitelist = ["CarRentView", "CarRentEdit", "CarRentView_Cancel", "MeetingView"];
  if (whitelist.includes(to.name)) {
    sessionStorage.setItem(
      "paramGet_workflowItem_rent",
      JSON.stringify(param_get.value)
    );
    // 從租借列表待審核tab進檢視頁才會有簽核按鈕
    // if (onWhichPage.value === "unchecked") {
    //   sessionStorage.setItem("car_approver", true)
    // } else {
    //   sessionStorage.removeItem("car_approver")
    // }
  } else {
    sessionStorage.removeItem("paramGet_workflowItem_rent");
  }
});

// 動態 c${ 1 ~ 4 } class 加入
const free_amount = ref();
const amount_list = computed(() => {
  return free_amount.value?.map(item => item.children.length) || [];
});

// ====== 檢視頁面進入判斷 ======
const view_workflowCheck = (item) => {
  switch (item.workflowType) {
    case "14":
    case "15":
      router.push({ name: "CarRentView", params: { id: item.rentCarApplyId } });
      break;
    case "16":
      router.push({ name: "MeetingView", params: { itemId: item.rentMeetingRoomApplyId } });
      break;
    case "17":
      router.push({
        name: "CarRentView_Cancel",
        params: {
          id_rent: item.rentCarApplyId,
          id_cancel: item.cancelRentCarApplyId,
        },
      });
      break;
    case "18":
      router.push({
        name: "MeetingView",
        params: {
          itemId: item.rentMeetingRoomApplyId,
          cancelId: item.cancelRentMeetingRoomApplyId,
        },
      });
      break;
    default:
      break;
  }
};

// ====== 編輯頁面判斷 =====
const edit_workflowCheck = (item) => {
  switch (item.workflowType) {
    case "14":
    case "15":
      router.push({ name: "CarRentEdit", params: { id: item.rentCarApplyId } });
      break;
    default:
      break;
  }
};

// ---------------
const isLoading = ref(false);

const onWhichPage = ref("unchecked");
async function pageRender() {
  checkAllVal.value = false;
  actionIdList.value = [];

  document.querySelector("body").classList.add("loading");
  isLoading.value = true;

  await getWorkflowItemRent();

  if (param_get.value.IsApprove === null || "") {
    count_wait.value = data_get.value.infos.length;
  }

  if (!data_get.value.status) {
    message_error.value = data_get.value.errorMessage;

    showLightBox.value = true;

    isLoading.value = false;
    document.querySelector("body").classList.remove("loading");
    return;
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
      actionIdList.value.push(item.rentWorkflowItemDetailId);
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

const approveClick = async (item = tempItem.value) => {
  decision.value = "approve";

  let isRentCarWorkflowType = item.workflowType === "14";
  let isExtendRentCar = item.extendRentEndTime;
  tempItem.value = item;

  // 借車流程跳配車通知，其它則直接進行簽核
  if (
    lightBox_confirm.value === false && //配車通知彈窗未開
    isRentCarWorkflowType && //借車流程
    !isExtendRentCar // 非延長借車類型
  ) {
    lightBox_confirm.value = true;
    return;
  }

  // 走一般租借簽核流程
  await approveRent();
};

const approveRent = async () => {
  const id = tempItem.value.rentWorkflowItemDetailId;
  // 2025-05-20 取消多選功能，只能單筆簽核(但這邊資料型別維持是陣列)
  param_postApprove.value.rentWorkflowItemDetailIds = [id];
  param_postApprove.value.carId = tempItem.value.carId;
  document.querySelector("body").classList.add("loading");
  const { data } = await postRentApprove();
  intParamPostApprove();
  lightBox_setCar.value = false;
  document.querySelector("body").classList.remove("loading");
  if (!data.status) {
    message_error.value = data.errorMessage;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("loading");
    return;
  }
  lightBoxSwitch.value = true;
}

const {
  value: setCar_value,
  errorMessage: setCar_errorMessage,
  validate: setCar_validate,
  resetField: setCar_resetField,
} = useField("vee_setCar", Yup.string().required("此為必填欄位"))

const prepareSetCar = async (item = null) => {

  //帶item參數就可以skip點擊確認流程
  if (item) {
    tempItem.value = item;
    noNeedRent.value = true;
  }

  lightBox_confirm.value = false;
  document.querySelector("body").classList.add("loading");
  // 取得下拉選單
  dropdown_carForSetCar.value.startTime = tempItem.value.rentStartTime;
  dropdown_carForSetCar.value.endTime = tempItem.value.rentEndTime;

  if (tempItem.value.carId !== 0) {
    setCar_value.value = tempItem.value.carId;
    getOverlapRentCarList()
  }

  await getDropDownCarForSetCar();
  document.querySelector("body").classList.remove("loading");

  lightBox_setCar.value = true;
}

const getOverlapRentCarList = async () => {
  if (setCar_value.value === "" || setCar_value.value === null) return;
  document.querySelector("body").classList.add("loading");
  //取得重疊時段借車狀態
  param_get_overlapCar.value.carId = setCar_value.value;
  param_get_overlapCar.value.rentStartTime = tempItem.value.rentStartTime;
  param_get_overlapCar.value.rentEndTime = tempItem.value.rentEndTime;
  const { data } = await getOverlapRentCarApplys();
  overlapRentCarList.value = data.infos;
  document.querySelector("body").classList.remove("loading");
}

// 配置車輛
const approveSetCar = async () => {
  await setCar_validate();
  if (setCar_errorMessage.value) return

  document.querySelector("body").classList.add("loading");
  param_post_setCar.value.rentCarApplyId = tempItem.value.rentCarApplyId;
  param_post_setCar.value.carId = setCar_value.value;

  const { data: data_setCar } = await postRentCarApplySetCar();
  intParamPostSetCar();
  if (!data_setCar.status) {
    message_error.value = data_setCar.errorMessage;
    lightBox_setCar.value = false;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("loading");
    return;
  }

  if (!noNeedRent.value) {
    await approveRent();
    lightBox_setCar.value = false;
    lightBoxSwitch.value = true;
    return
  }

  lightBox_setCar.value = false;
  noNeedRent.value = false;
  setCar_resetField();
  overlapRentCarList.value = [];

  await pageRender();

  document.querySelector("body").classList.remove("loading");
}

// 簽核成功彈窗的確認按鈕
const approveConfirm = async () => {
  pageRender();
  // checkAllVal.value = false;
  lightBoxSwitch.value = false;
};

const rejectClick = (id) => {
  decision.value = "reject";

  if (Array.isArray(id)) {
    id.forEach((item) =>
      param_postReject.value.rentWorkflowItemDetailIds.push(item)
    );
  } else {
    param_postReject.value.rentWorkflowItemDetailIds = [id];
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

  const { data } = await postRentReject();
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

  if (param_get.value.RentStartTime && param_get.value.RentEndTime) {
    if (
      new Date(param_get.value.RentStartTime) >
      new Date(param_get.value.RentEndTime)
    ) {
      param_get.value.RentEndTime = null;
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

    param_get.value.IsDesc = false;
    param_get.value.OrderBy = "";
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
const lightBox_confirm = ref(false);
const lightBox_setCar = ref(false);
const tempItem = ref({});
const overlapRentCarList = ref([]);
const noNeedRent = ref(false); //跳過確認流程的開關

// for department 未有公司的情況 -------
const store = useStoreWorkflowItem();
const { getWorkflowItemWaitParams } = storeToRefs(store);

const storeWorkflowItemWaitCounts = useWorkflowItemWaitCountsStore();
const { waitCounts: storeWaitCounts } = storeToRefs(storeWorkflowItemWaitCounts);

// 把待簽核數更新給導覽選單
watch(count_wait, (newValue) => {
  storeWaitCounts.value.WorkflowItem_Rent_waitCount = newValue;
})
</script>

<template>
  <DepartmentSelect :companyId="getWorkflowItemWaitParams.companyId" @departmentTree="getDepartmentTreeData" />
  <LightBox :lightBoxSwitch="routerLink.showLightBox" :small="true">
    <div class="light_remind_text normal">
      <img src="@/assets/img/icon/warning.svg" />
      <p>
        {{ routerLink.errorMessage }}
      </p>
    </div>
    <div class="btn_box jcc">
      <Router-link v-if="routerLink.switch" :to="{ name: routerLink.permission ? 'CompanyList' : 'Index' }"
        class="btn deep l_size long_size">
        {{ routerLink.permission ? "前往公司資訊管理" : "返回首頁" }}
      </Router-link>
      <a v-else href="javascript:;" class="btn deep l_size long_size" @click="routerLink.showLightBox = false">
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
            <textarea name="overtimeRemark" cols="30" rows="10" v-model="vee_value" maxlength="200" />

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
      <a href="javascript:;" class="btn deep l_size long_size" @click="(showLightBox = false), (message_error = '')">
        關閉
      </a>
    </div>
  </LightBox>

  <LightBox :lightBoxSwitch="lightBox_confirm" :small="true">
    <div class="light_remind_text normal">
      <div class="light_box_title">是否同意借車</div>
    </div>

    <div class="btn_box jcc">
      <a href="javascript:;" class="btn yellow l_size long_size" @click="prepareSetCar()">
        確認，進行配車
      </a>
      <a href="javascript:;" class="btn gray l_size long_size" @click="lightBox_confirm = false; tempItem = {}">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </a>
    </div>
  </LightBox>

  <LightBox :lightBoxSwitch="lightBox_setCar" :setCar="true">
    <div class="rentCarInfo">
      <div class="label_form">
        <p class="row_type">
        <div class="row_title wa tl">出借人:&emsp;</div>
        <div class="row_content">{{ tempItem.employeeName }}</div>
        </p>
        <p class="row_type with_normal_item">
        <div class="row_title wa tl">開始時間:</div>
        <div class="row_content">{{ dayjs(tempItem.rentStartTime).format("YYYY/MM/DD HH:mm") }}</div>
        </p>
        <p class="row_type with_normal_item">
        <div class="row_title wa tl">結束時間:</div>
        <div class="row_content">{{ dayjs(tempItem.rentEndTime).format("YYYY/MM/DD HH:mm") }}</div>
        </p>
        <div class="row_type mt_1rem">
          <div class="row_title wa lt">*選擇車輛</div>
          <div class="row_content break gap_small">
            <div class="select_box" :class="{ type_red: setCar_errorMessage }">
              <label class="select_main">
                <select name="carId" required v-model="setCar_value" @change="getOverlapRentCarList()">
                  <option value="" selected disabled>請選擇</option>
                  <template v-for="item in resultDropdownCarForSetCar.infos" :key="item.value">
                    <option :value="item.value">
                      {{ item.text }}
                    </option>
                  </template>
                </select>

                <b class="title">車輛</b>
                <ShowSvg name="arrow_b" />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
    <p>{{ setCar_errorMessage }}</p>
    <div class="rentCarBottom">
      <div class="overlapList">
        <p class="tc">-重疊時段借車人員-</p>
        <div class="overlapList_content">
          <template v-if="overlapRentCarList.length > 0">
            <div class="overlapList_content_item" v-for="(item, index) in overlapRentCarList" :key="index">
              <p>出借人: <span>{{ item.employeeName }}</span></p>
              <p>使用狀況: <span :class="{ c_red: item.useStatus === '使用中' }">{{ item.useStatus }}</span></p>
              <p>開始時間: <span>{{ dayjs(item.rentStartTime).format("YYYY/MM/DD HH:mm") }}</span></p>
              <p>結束時間: <span>{{ dayjs(item.rentEndTime).format("YYYY/MM/DD HH:mm") }}</span></p>
            </div>
          </template>
          <template v-else>
            <p class="tc">---</p>
          </template>
        </div>
      </div>
      <div class="btn_box jcc">
        <!-- <a href="javascript:;" class="btn yellow l_size" @click="approveSetCar()">
          <ShowSvg name="send"></ShowSvg>
          確認
        </a> -->
        <button v-if="!overlapRentCarList.some(item => item.useStatus === '使用中')" type="button"
          class="btn yellow l_size" @click="approveSetCar()">
          <ShowSvg name="send"></ShowSvg>
          確認
        </button>
        <button type="button" class="btn gray l_size" @click="lightBox_setCar = false">取消</button>
      </div>
    </div>
  </LightBox>

  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>

    <div class="tabs_box">
      <div class="papa_tab_box">
        <p class="papa_tab" :class="{ focus: param_get.IsApprove === null }" @click="papaTabChange('unchecked')">
          <b>申請單簽核</b>
          <span class="count"> {{ count_wait }} </span>
        </p>

        <p class="papa_tab" :class="{ focus: param_get.IsApprove === true }" @click="papaTabChange('approve')">
          <b>簽核同意</b>
        </p>

        <p class="papa_tab" :class="{ focus: param_get.IsApprove === false }" @click="papaTabChange('reject')">
          <b>簽核駁回</b>
        </p>
      </div>
    </div>

    <div class="tool_box">
      <div class="search_box">
        <div class="text_box has_icon date">
          <label class="text_main">
            <Datepicker class="date_picker_fit" :class="{ haveVal: param_get.RentStartTime }" week-start="0"
              locale="zh-TW" hideOffsetDates autoApply showNowButton nowButtonLabel="TODAY" :clearable="true"
              :enableTimePicker="false" :format="format" v-model="param_get.RentStartTime"
              @update:model-value="searchDateChange()">
              <template #input-icon>
                <ShowSvg name="date" />
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: param_get.RentStartTime }">開始時間</b>
          </label>
        </div>

        <div class="text_box has_icon date">
          <label class="text_main">
            <Datepicker class="date_picker_fit" :class="{ haveVal: param_get.RentEndTime }" week-start="0"
              locale="zh-TW" hideOffsetDates autoApply showNowButton nowButtonLabel="TODAY" :clearable="true"
              :enableTimePicker="false" :format="format" v-model="param_get.RentEndTime"
              :minDate="param_get.RentStartTime" @update:model-value="searchDateChange()">
              <template #input-icon>
                <ShowSvg name="date" />
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: param_get.RentEndTime }">結束時間</b>
          </label>
        </div>

        <div class="select_box mobile_50">
          <label class="select_main">
            <select required @change="pageRender()" v-model="param_get.WorkflowType">
              <option :value="null">全部</option>
              <template v-for="item in dropdown_rentWorkflowType?.infos" :key="item.value">
                <option :value="item.value">
                  {{ item.text }}
                </option>
              </template>
            </select>
            <b class="title">租借類別</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>
      </div>

      <!-- <div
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
      </div> -->
    </div>

    <div class="table_box scroll" :class="{ noDataTable: data_get.infos?.length < 1 }">
      <table>
        <thead>
          <tr>
            <!-- <th class="w_50" v-show="onWhichPage === 'unchecked'">
              <label class="check_main in_table jcc">
                <input
                  type="checkbox"
                  v-model="checkAllVal"
                  @change="checkAll($event)"
                />
                <b />
              </label>
            </th> -->
            <th class="sort tc w_120">
              <span>
                申請日期
                <a href="javascript:;" class="sort" @click="sort('applyDate', $event)">
                  <ShowSvg name="sort"></ShowSvg>
                </a>
              </span>
            </th>
            <th class="sort">
              <span>公司名稱</span>
            </th>
            <th class="sort">
              <span>車牌</span>
            </th>
            <th class="sort w_120 tc">
              <span>
                申請人
                <a href="javascript:;" class="sort" @click="sort('employeeName', $event)">
                  <ShowSvg name="sort"></ShowSvg>
                </a>
              </span>
            </th>
            <th class="sort w_100">
              <span>
                類別
                <a href="javascript:;" class="sort" @click="sort('workflowType', $event)">
                  <ShowSvg name="sort"></ShowSvg>
                </a>
              </span>
            </th>
            <th class="sort tc w_175">
              <span>
                開始時間
                <a href="javascript:;" class="sort" @click="sort('RentStartTime', $event)">
                  <ShowSvg name="sort"></ShowSvg>
                </a>
              </span>
            </th>
            <th class="sort tc w_175">
              <span>
                結束時間
                <a href="javascript:;" class="sort" @click="sort('RentEndTime', $event)">
                  <ShowSvg name="sort"></ShowSvg>
                </a>
              </span>
            </th>
            <th class="sort tc w_175">
              <span>
                歸還時間
                <a href="javascript:;" class="sort" @click="sort('DropOffTime', $event)">
                  <ShowSvg name="sort"></ShowSvg>
                </a>
              </span>
            </th>
            <th class="sort tc w_175">
              <span>
                延長時間
                <a href="javascript:;" class="sort" @click="sort('extendRentEndTime', $event)">
                  <ShowSvg name="sort"></ShowSvg>
                </a>
              </span>
            </th>
            <th v-show="onWhichPage !== 'unchecked'" class="sort tc w_120">
              <span>
                簽核日期
                <a href="javascript:;" class="sort" @click="sort('workflowDate', $event)">
                  <ShowSvg name="sort"></ShowSvg>
                </a>
              </span>
            </th>
            <th v-show="onWhichPage === 'reject'" class="sort">
              <span>
                駁回原因
                <a href="javascript:;" class="sort" @click="sort('rejectRemark', $event)">
                  <ShowSvg name="sort"></ShowSvg>
                </a>
              </span>
            </th>
            <th class="from_tools">操作</th>
          </tr>
        </thead>

        <tbody v-if="!isLoading">
          <tr v-for="(item, index) in data_get.infos" :key="item.rentWorkflowItemDetailId">
            <!-- {{ item }} -->
            <!-- <td v-if="onWhichPage === 'unchecked'" class="tc none_title">
              <label class="check_main in_table jcc">
                <input
                  type="checkbox"
                  :value="item.rentWorkflowItemDetailId"
                  v-model="actionIdList"
                />
                <b></b>
              </label>
            </td> -->
            <td data-name="申請日期" class="tc">
              {{
                `${item.applyDate
                  ? dateFactory.dateFormatWithZero(new Date(item.applyDate))
                  : ""
                }`
              }}
            </td>
            <td data-name="公司名稱" class="keep">
              {{ item.companyName }}
            </td>
            <td data-name="車牌" class="keep"
              :class="{ c_red: onWhichPage === 'approve' && item.rentCarTimeClash && item.canSetCar }">
              {{ item.rentName }}
            </td>
            <td data-name="申請人" class="keep tc">
              {{ item.employeeName }}
            </td>
            <td data-name="類別">
              {{ item.workflowTypeName }}
            </td>
            <td data-name="開始時間" class="tc c_main">
              {{
                item.rentStartTime
                  ? dayjs(item.rentStartTime).format("YYYY/MM/DD HH:mm")
                  : "-"
              }}
            </td>
            <td data-name="結束時間" class="tc">
              {{
                item.rentEndTime
                  ? dayjs(item.rentEndTime).format("YYYY/MM/DD HH:mm")
                  : "-"
              }}
            </td>
            <td data-name="歸還時間" class="tc">
              {{
                item.dropOffTime
                  ? dayjs(item.dropOffTime).format("YYYY/MM/DD HH:mm")
                  : "-"
              }}
            </td>
            <td data-name="延長時間" class="tc">
              {{
                item.extendRentEndTime
                  ? dayjs(item.extendRentEndTime).format("YYYY/MM/DD HH:mm")
                  : "-"
              }}
            </td>
            <td v-show="onWhichPage !== 'unchecked'" data-name="簽核日期" class="tc">
              {{
                item.workflowDate
                  ? dayjs(item.workflowDate).format("YYYY/MM/DD HH:mm")
                  : "-"
              }}
            </td>

            <td v-show="onWhichPage === 'reject'" data-name="駁回原因">
              {{ item.rejectRemark }}
            </td>
            <td class="from_tools" :class="`c${amount_list[index]}`">
              <div class="from_tools_box free_amount" ref="free_amount">
                <a v-if="routeLimit?.isRead" href="javascript:;" type="button" class="td_green"
                  @click="view_workflowCheck(item)">
                  <ShowSvg name="detail"></ShowSvg>
                  {{
                    item.workflowType === "17" || item.workflowType === "18"
                      ? "註銷檢視"
                      : "檢視"
                  }}
                </a>

                <a v-if="onWhichPage === 'unchecked' && routeLimit?.isUpdate && item.workflowType !== '17' && item.workflowType !== '14'"
                  href="javascript:;" type="button" class="td_brown" @click="edit_workflowCheck(item)">
                  <ShowSvg name="edit"></ShowSvg>
                  編輯
                </a>

                <a v-show="onWhichPage === 'unchecked' && routeLimit?.isUpdate" href="javascript:;" class="td_tiffany"
                  @click="approveClick(item)">
                  <ShowSvg name="check"></ShowSvg>
                  同意
                </a>
                <a v-show="onWhichPage === 'unchecked' && routeLimit?.isUpdate" href="javascript:;" class="td_red"
                  @click="rejectClick(item.rentWorkflowItemDetailId)">
                  <ShowSvg name="delete"></ShowSvg>
                  駁回
                </a>
                <a v-if="onWhichPage === 'approve' && routeLimit?.isUpdate && item.canSetCar" href="javascript:;"
                  type="button" class="td_blue" @click="prepareSetCar(item)">
                  <ShowSvg name="edit"></ShowSvg>
                  車輛配置
                </a>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p v-if="!data_get.infos?.length" class="noDataText" />

    <Pagination :currentPage="param_get.CurrentPage" :pageSize="param_get.PageSize" :totalCount="data_get.totalCount"
      @pageChange="pageChange" @pageSizeChange="pageSizeChange" />
  </div>
</template>
