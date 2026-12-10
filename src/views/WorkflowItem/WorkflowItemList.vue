<script setup>
import {
  onMounted,
  ref,
  watch,
  watchEffect,
  computed,
  onUnmounted,
  shallowRef,
} from "vue";
import { storeToRefs } from "pinia";
import { useRoute, useRouter } from "vue-router";

import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreEmployee } from "@/store/employee";
import { useStoreGoOut } from "@/store/BusinessTrip";
import { useStoreWorkflow } from "@/store/workflow";
import { useStoreWorkflowItem } from "@/store/workflowItem";
// import { useStoreCompanyLeave } from "@/store/companyLeave";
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

const routeLimit = computed(() =>
  routeInfo.value.find((item) => item.menuName === "WorkflowItemList")
);
const routeLimitCompensate = computed(() =>
  routeInfo.value.find((item) => item.menuName === "CompensateList")
);
const routeLimitDayOff = computed(() =>
  routeInfo.value.find((item) => item.menuName === "DayOffList")
);
const routeLimitBusinessTrip = computed(() =>
  routeInfo.value.find((item) => item.menuName === "BusinessTripList")
);
const routeLimitOvertime = computed(() =>
  routeInfo.value.find((item) => item.menuName === "OvertimeList")
);
const routeLimitEmployee = computed(() =>
  routeInfo.value.find((item) => item.menuName === "EmployeeList")
);
const routeLimitHoliday = computed(() =>
  routeInfo.value.find((item) => item.menuName === "HolidayView")
);
const fromToolsLimit = (type) => {
  let leave = 0;
  if (routeLimit?.value.isUpdate && onWhichPage.value === "unchecked")
    leave += 2;
  if (type) leave += 1;
  return `c${leave}`;
};
const cancelFromToolsLimit = () => {
  let leave = 0;
  if (routeLimit?.value.isUpdate && onWhichPage.value === "cancel") leave += 2;
  if (
    (getWorkflowItemWaitParams.workflowType === "11" &&
      routeLimitDayOff?.isRead) ||
    (getWorkflowItemWaitParams.workflowType === "12" &&
      routeLimitOvertime?.isRead) ||
    (getWorkflowItemWaitParams.workflowType === "13" &&
      routeLimitBusinessTrip?.isRead)
  )
    leave += 1;
  return `c${leave}`;
};

const route = useRoute();
const router = useRouter();
const store = useStoreWorkflowItem();
const storeWorkflow = useStoreWorkflow();
const storeWorkflowItemWaitCounts = useWorkflowItemWaitCountsStore();
const clockWhereData = ref({
  isClockAnywhere: false,
  clockWhereLightBoxSwitch: false,
  getClockWhere: async (id) => {
    goGooutAnywhereParam.value.gooutId = id;
    document.querySelector("body").classList.add("loading");
    await actionGetGooutAnywhereClockAsync();
    document.querySelector("body").classList.remove("loading");
    if (goOutErrorMessage.value !== "") {
      store.resultErrorMessage = goOutErrorMessage.value;
      remindLightBoxSwitch.value = true;
    } else {
      clockWhereData.value.clockWhereLightBoxSwitch = true;
    }
  },
});

const {
  param_approveWorkflowItem,
  param_rejectWorkflowItem,
  getWorkflowItemWaitParams,
  resultWorkflowItemWait,
  resultWorkflowItemWaitCountAsync,
  companyWorkflowItemData,
  cancelCompanyWorkflowItemData,
} = storeToRefs(store);
const {
  getWorkflowItemAlreadyApprove,
  postRejectWorkflowItem,
  postApproveWorkflowItem,
  getWorkflowItemWait,
  actionGetWorkflowItemWaitCountAsync,
  getWorkflowCancelWaitAsync,
  actionGetWorkflowCancelWaitCountAsync,
  postWorkflowCancelApproveAsync,
  postWorkflowCancelRejectAsync,
} = store;
const { workflowParam, resultWorkflow } = storeToRefs(storeWorkflow);

// 下拉選單
const storeDropdown = useStoreDropdowns();
const {
  resultDropdownWorkOvertime,
  resultDropdownCompany,
  resultDropdownLeaveType,
} = storeToRefs(storeDropdown);
const {
  actionGetDropdownWorkOvertimePayMethodAsync,
  actionGetDropdownCompanyAsync,
  actionGetDropdownLeaveTypeAsync,
} = storeDropdown;

const storeGoOut = useStoreGoOut();
const {
  goGooutAnywhereParam,
  resultGooutAnywhere,
  resultErrorMessage: goOutErrorMessage,
} = storeToRefs(storeGoOut);
const { actionGetGooutAnywhereClockAsync } = storeGoOut;

// 職員
const storeEmployee = useStoreEmployee();
const { actionGetEmployeeAsync } = storeEmployee;
const { employeeParam, resultEmployee } = storeToRefs(storeEmployee);

// const storeCompanyLeave = useStoreCompanyLeave();
// const { getCompanyLeaveParam, resultCompanyLeave } =
//   storeToRefs(storeCompanyLeave);
// const { actionGetCompanyLeaveAsync } = storeCompanyLeave;

const showButtons = ref(false);
const waitCount = ref(0);
const cancelWaitCount = ref(0);
const isLoading = ref(false);
let userData;

onUnmounted(() => {
  // 該事件在跳轉時執行
  const whitelist = [
    "EmployeeWorkflowItemView",
    "CompensateView",
    "DayOffView",
    "OvertimeView",
    "BusinessTripView",
    "HolidayWorkflowItemView",
    "DayOffCancelView",
    "OvertimeCancelView",
    "BusinessTripCancelView",
  ];
  // 設置白名單，訪問以下的名稱就可以保留搜尋條件
  if (
    whitelist.indexOf(router.options.history.state.current.split("/")[1]) === -1
  ) {
    sessionStorage.removeItem("workflowStoreData");
    // 跳轉到非白名單的頁面，移除儲存的搜尋條件
  } else {
    sessionStorage.setItem(
      "workflowStoreData",
      JSON.stringify(getWorkflowItemWaitParams.value)
    );
  }
  sessionStorage.removeItem("isReload");
});

onMounted(async () => {
  store.$reset();
  storeWorkflow.$reset();
  storeDropdown.$reset();
  // storeCompanyLeave.$reset();
  userData = JSON.parse(localStorage.getItem("erpUserInfo"));
  document.querySelector("body").classList.add("loading");
  getWorkflowItemWaitParams.value.companyId = null;
  getWorkflowItemWaitParams.value.workflowType = route.params.workFlowType;

  if (route.params.isCancel === "1") {
    onWhichPage.value = "cancel";
  }

  const workflowStoreData = sessionStorage.getItem("workflowStoreData")
    ? JSON.parse(sessionStorage.getItem("workflowStoreData"))
    : null;

  if (!sessionStorage.getItem("isReload") && workflowStoreData) {
    // 沒有"isReload" & storeData有東西的情況下才會執行
    sessionStorage.setItem("isReload", "set");
    // 設置"isReload"，用來判斷是否重新整理過
    getWorkflowItemWaitParams.value = workflowStoreData;

    if (
      getWorkflowItemWaitParams.value.workflowType === "11" ||
      getWorkflowItemWaitParams.value.workflowType === "12" ||
      getWorkflowItemWaitParams.value.workflowType === "13"
    ) {
      onWhichPage.value = "cancel";
    }
  }

  await actionGetDropdownCompanyAsync();
  if (resultDropdownCompany.value.infos.length === 0) {
    routerLink.value.errorMessage = "查無公司資料，請先新增";
    routerLink.value.showLightBox = true;
    routerLink.value.switch = true;
    routerLink.value.permission = routeInfo.value.find(
      (item) => item.menuName === "CompanyList"
    )?.isCreate;
  }

  employeeParam.value.isPage = false;

  await Promise.all([
    actionGetDropdownWorkOvertimePayMethodAsync(),
    actionGetDropdownLeaveTypeAsync(),
    actionGetEmployeeAsync(),
  ]);

  // getCompanyLeaveParam.value.companyId =
  //   getWorkflowItemWaitParams.value.companyId;
  // getCompanyLeaveParam.value.isPage = false;
  // await actionGetCompanyLeaveAsync();

  // if (sessionStorage.getItem("isReload")) {
  //   getWorkflowItemWaitParams.value.workflowType = "04";
  // } else {
  //   sessionStorage.setItem("isReload", "set");
  // }
  await pageRender();
  workflowParam.value.companyId = "";

  await storeWorkflow.actionGetWorkflowAsync();
  document.querySelector("body").classList.remove("loading");

  if (storeWorkflow.resultErrorMessage !== "") {
    store.resultErrorMessage = storeWorkflow.resultErrorMessage;
    remindLightBoxSwitch.value = true;
    return;
  }

  const judgeSame = {};
  resultWorkflow.value.infos = resultWorkflow.value.infos.filter((item) => {
    if (item.workflowType in judgeSame === false) {
      judgeSame[item.workflowType] = "";
      return item;
    }
  });
});

// page name: unchecked, approve, reject
const onWhichPage = ref("unchecked");
async function pageRender(situation) {
  checkAllVal.value = false;
  actionIdList.value = [];
  document.querySelector("body").classList.add("loading");

  switch (getWorkflowItemWaitParams.value.workflowType) {
    case "04":
      // 補卡
      getWorkflowItemWaitParams.value.leaveType = null;
      getWorkflowItemWaitParams.value.departmentId = null;
      getWorkflowItemWaitParams.value.payMethod = null;
      departmentNameSelect.value = [null];
      break;
    case "05":
      // 加班
      getWorkflowItemWaitParams.value.clockAmendType = null;
      getWorkflowItemWaitParams.value.leaveType = null;
      getWorkflowItemWaitParams.value.departmentId = null;
      departmentNameSelect.value = [null];
      break;
    case "07":
      // 請假
      getWorkflowItemWaitParams.value.clockAmendType = null;
      getWorkflowItemWaitParams.value.departmentId = null;
      getWorkflowItemWaitParams.value.payMethod = null;
      departmentNameSelect.value = [null];
      break;
    case "08":
      // 外出
      getWorkflowItemWaitParams.value.clockAmendType = null;
      getWorkflowItemWaitParams.value.leaveType = null;
      getWorkflowItemWaitParams.value.departmentId = null;
      getWorkflowItemWaitParams.value.payMethod = null;
      departmentNameSelect.value = [null];
      break;
    case "09":
      // 自行排休
      getWorkflowItemWaitParams.value.clockAmendType = null;
      getWorkflowItemWaitParams.value.leaveType = null;
      getWorkflowItemWaitParams.value.departmentId = null;
      getWorkflowItemWaitParams.value.payMethod = null;
      departmentNameSelect.value = [null];
      break;
    case "10":
      // 帳號
      getWorkflowItemWaitParams.value.clockAmendType = null;
      getWorkflowItemWaitParams.value.leaveType = null;
      getWorkflowItemWaitParams.value.payMethod = null;
      break;
    case "19":
      // 打卡認列
      getWorkflowItemWaitParams.value.leaveType = null;
      getWorkflowItemWaitParams.value.departmentId = null;
      getWorkflowItemWaitParams.value.payMethod = null;
      departmentNameSelect.value = [null];
      break;
    default:
      getWorkflowItemWaitParams.value.leaveType = null;
      getWorkflowItemWaitParams.value.departmentId = null;
      getWorkflowItemWaitParams.value.payMethod = null;
      departmentNameSelect.value = [null];
      getWorkflowItemWaitParams.value.clockAmendType = null;
      break;
  }
  if (onWhichPage.value === "unchecked") {
    isLoading.value = true;
    const res = await getWorkflowItemWait();
    showButtons.value = resultWorkflowItemWait.value.infos?.length > 0;
    if (!res || !res.status) {
      store.resultErrorMessage = res?.resultErrorMessage ?? "系統錯誤";
      remindLightBoxSwitch.value = true;
      document.querySelector("body").classList.remove("loading");
      isLoading.value = false;
      return;
    }

    if (situation !== true) {
      await waitCountEvent();
    }

    isLoading.value = false;
    document.querySelector("body").classList.remove("loading");
  } else if (onWhichPage.value === "approve") {
    isLoading.value = true;
    getWorkflowItemWaitParams.value.isApprove = true;
    const res = await getWorkflowItemAlreadyApprove();
    document.querySelector("body").classList.remove("loading");
    if (!res || !res.status) {
      store.resultErrorMessage = res?.resultErrorMessage ?? "系統錯誤";
      remindLightBoxSwitch.value = true;
      return;
    }
    clockWhereData.value.isClockAnywhere =
      !!resultWorkflowItemWait.value.infos.find(
        (item) => item.isClockAnywhere === true
      );
    isLoading.value = false;
  } else if (onWhichPage.value === "cancel") {
    isLoading.value = true;
    getWorkflowItemWaitParams.value.isApprove = false;
    const res = await getWorkflowCancelWaitAsync();
    document.querySelector("body").classList.remove("loading");
    if (!res || !res.status) {
      store.resultErrorMessage = res?.resultErrorMessage ?? "系統錯誤";
      remindLightBoxSwitch.value = true;
      return;
    }
    showButtons.value = resultWorkflowItemWait.value.infos?.length > 0;

    if (situation !== true) {
      await waitCountEvent();
    }

    isLoading.value = false;
    document.querySelector("body").classList.remove("loading");
  } else {
    isLoading.value = true;
    getWorkflowItemWaitParams.value.isApprove = false;
    const res = await getWorkflowItemAlreadyApprove();
    document.querySelector("body").classList.remove("loading");
    if (!res || !res.status) {
      store.resultErrorMessage = res?.resultErrorMessage ?? "系統錯誤";
      remindLightBoxSwitch.value = true;
      return;
    }
    isLoading.value = false;
  }
}

const workflowItemData = ref(
  new Map([
    ["04", ["補卡", 0]],
    ["05", ["加班", 0]],
    ["07", ["請假", 0]],
    ["08", ["外出", 0]],
    ["09", ["排休", 0]],
    ["10", ["帳號", 0]],
    ["11", ["註銷請假", 0]],
    ["12", ["註銷加班", 0]],
    ["13", ["註銷外出", 0]],
    ["19", ["打卡認列", 0]],
  ])
);

// tabs change
const papaTabChange = (onPage) => {
  if (onWhichPage.value !== onPage) {
    getWorkflowItemWaitParams.value.workflowType =
      onPage === "cancel" ? "11" : "04";
  }
  onWhichPage.value = onPage;
  getWorkflowItemWaitParams.value.orderBy = "";
  getWorkflowItemWaitParams.value.isDesc = true;
  // store.$reset();
  getWorkflowItemWaitParams.value.currentPage = 1;
  pageRender(true);
};

const childTabChange = (workflowType) => {
  getWorkflowItemWaitParams.value.workflowType = workflowType;
  getWorkflowItemWaitParams.value.orderBy = "";
  getWorkflowItemWaitParams.value.isDesc = true;
  resultWorkflowItemWait.value = {};
  getWorkflowItemWaitParams.value.currentPage = 1;
  pageRender(true);
};

// search
const searchClick = () => pageRender();

// pagination
const pageChange = (goToPage) => {
  getWorkflowItemWaitParams.value.currentPage = goToPage;
  pageRender(true);
};
const pageSizeChange = (pageSize) => {
  getWorkflowItemWaitParams.value.pageSize = pageSize;
  getWorkflowItemWaitParams.value.currentPage = 1;
  pageRender(true);
};

// veevalidate
const {
  value: vee_value,
  errorMessage,
  errors,
  validate,
} = useField("vee_test", Yup.string().required("此為必填欄位"));

// 全選
const actionIdList = ref([]);
const checkAllVal = ref(false);
const checkAll = (event) => {
  actionIdList.value = [];

  if (event.target.checked) {
    resultWorkflowItemWait.value.infos.map((item) => {
      actionIdList.value.push(
        onWhichPage.value === "cancel"
          ? item.workflowCancelDetailId
          : item.workflowItemDetailId
      );
    });
  }
};

// lightbox approve/reject
const lightBoxSwitch = ref(false);
const decision = ref("");
const actionId = ref();

const approveClick = async (id) => {
  document.querySelector("body").classList.add("loading");
  decision.value = "approve";
  param_approveWorkflowItem.value.workflowItemDetailId = [id];
  const res =
    onWhichPage.value === "cancel"
      ? await postWorkflowCancelApproveAsync()
      : await postApproveWorkflowItem();
  document.querySelector("body").classList.remove("loading");
  if (!res.data.status) {
    store.resultErrorMessage = res.data.errorMessage;
    remindLightBoxSwitch.value = true;
    return;
  }
  lightBoxSwitch.value = true;
  pageRender();
};

const approveAllClick = async () => {
  document.querySelector("body").classList.add("loading");
  decision.value = "approve";
  param_approveWorkflowItem.value.workflowItemDetailId = actionIdList.value;
  const res =
    onWhichPage.value === "cancel"
      ? await postWorkflowCancelApproveAsync()
      : await postApproveWorkflowItem();
  document.querySelector("body").classList.remove("loading");
  if (!res.data.status) {
    store.resultErrorMessage = res.data.errorMessage;
    remindLightBoxSwitch.value = true;
    return;
  }
  await pageRender();
  lightBoxSwitch.value = true;
};

const approveConfirm = async () => {
  // if (!res.status) {
  //   store.resultErrorMessage = res.resultErrorMessage;
  //   remindLightBoxSwitch.value = true;
  //   return;
  // }
  checkAllVal.value = false;
  lightBoxSwitch.value = false;
  pageRender();
};

const rejectClick = (id) => {
  param_rejectWorkflowItem.value.workflowItemDetailId = [id];
  decision.value = "reject";
  lightBoxSwitch.value = true;
};

const rejectAllClick = () => {
  param_rejectWorkflowItem.value.workflowItemDetailId = actionIdList.value;
  decision.value = "reject";
  lightBoxSwitch.value = true;
};

const rejectConfirm = async () => {
  document.querySelector("body").classList.add("loading");
  const res = await validate();
  document.querySelector("body").classList.remove("loading");
  if (errors.value.length !== 0) return;
  param_rejectWorkflowItem.value.rejectRemark = vee_value.value;
  document.querySelector("body").classList.add("loading");
  const res2 =
    onWhichPage.value === "cancel"
      ? await postWorkflowCancelRejectAsync()
      : await postRejectWorkflowItem();
  document.querySelector("body").classList.remove("loading");
  if (!res2.data.status) {
    store.resultErrorMessage = res2.data.errorMessage;
    remindLightBoxSwitch.value = true;
    return;
  }
  // if (!res3.status) {
  //   store.resultErrorMessage = res.resultErrorMessage;
  //   remindLightBoxSwitch.value = true;
  //   return;
  // }
  vee_value.value = "";
  lightBoxSwitch.value = false;
  checkAllVal.value = false;
  pageRender();
};

const remindLightBoxSwitch = ref(false);
const dropdownDepartmentList = ref([]);
const companyNameSelect = ref(null);
const departmentNameSelect = ref([null]);
const routerLink = shallowRef({
  switch: false,
  permission: false,
  errorMessage: "",
  showLightBox: false,
});

const selectChangeEvent = async (situation) => {
  document.querySelector("body").classList.add("loading");
  getWorkflowItemWaitParams.value.currentPage = 1;

  if (situation === "company") {
    dropdownDepartmentList.value = [];
    departmentNameSelect.value = [null];
    // getCompanyLeaveParam.value.companyId =
    //   getWorkflowItemWaitParams.value.companyId;
    // await actionGetCompanyLeaveAsync();
  }

  if (situation === "date") {
    if (
      getWorkflowItemWaitParams.value.searchStartDate &&
      getWorkflowItemWaitParams.value.searchEndDate
    ) {
      if (
        new Date(getWorkflowItemWaitParams.value.searchStartDate) >
        new Date(getWorkflowItemWaitParams.value.searchEndDate)
      ) {
        getWorkflowItemWaitParams.value.searchEndDate = null;
      }
    }
  }

  await pageRender(true);
  document.querySelector("body").classList.remove("loading");
};
const getDepartmentTreeData = (data) => {
  dropdownDepartmentList.value = data;
  let i = data.length;
  while (i--) i === 0 ? null : departmentNameSelect.value.push(null);
};
const departmentEvent = async (selectId) => {
  document.querySelector("body").classList.add("loading");
  getWorkflowItemWaitParams.value.currentPage = 1;
  let nullSwitch;
  for (let i in departmentNameSelect.value) {
    if (nullSwitch) departmentNameSelect.value[i] = null;
    if (parseInt(departmentNameSelect.value[i]) === selectId) nullSwitch = true;
    if (departmentNameSelect.value[i] === null) {
      if (parseInt(i) === 0)
        getWorkflowItemWaitParams.value.departmentId = null;
      nullSwitch = true;
    } else {
      getWorkflowItemWaitParams.value.departmentId = parseInt(
        departmentNameSelect.value[i]
      );
    }
  }
  await pageRender(true);
  document.querySelector("body").classList.remove("loading");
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

  getWorkflowItemWaitParams.value.orderBy = name;

  if (event.target.classList.contains("sort_down")) {
    domClear();
    event.target.classList.add("sort_up");
    getWorkflowItemWaitParams.value.isDesc = true;
  } else if (event.target.classList.contains("sort_up")) {
    domClear();

    getWorkflowItemWaitParams.value.isDesc = false;
    getWorkflowItemWaitParams.value.orderBy = "";
  } else {
    domClear();
    event.target.classList.add("sort_down");
    getWorkflowItemWaitParams.value.isDesc = false;
  }

  await pageRender(true);
  document.querySelector("body").classList.remove("loading");
};

const waitCountEvent = async () => {
  document.querySelector("body").classList.add("loading");
  workflowItemData.value = new Map([
    ["04", ["補卡", 0]],
    ["05", ["加班", 0]],
    ["07", ["請假", 0]],
    ["08", ["外出", 0]],
    ["09", ["排休", 0]],
    ["10", ["帳號", 0]],
    ["11", ["註銷請假", 0]],
    ["12", ["註銷加班", 0]],
    ["13", ["註銷外出", 0]],
    ["19", ["打卡認列", 0]],
  ]);
  waitCount.value = 0;
  cancelWaitCount.value = 0;
  companyWorkflowItemData.value = new Map();
  cancelCompanyWorkflowItemData.value = new Map();

  if (!resultDropdownCompany.value.infos) {
    await actionGetDropdownCompanyAsync();
  }

  // 先抓出各家公司的待簽核數量，並把結果灌進resultDropdownCompany
  await Promise.all(
    resultDropdownCompany.value.infos?.map((item) =>
      actionGetWorkflowItemWaitCountAsync(item.value)
    )
  );

  // 先抓出各家公司的待簽核數量，並把結果灌進resultDropdownCompany
  await Promise.all(
    resultDropdownCompany.value.infos?.map((item) =>
      actionGetWorkflowCancelWaitCountAsync(item.value)
    )
  );

  // 再來抓所有公司的待簽核數量
  await actionGetWorkflowItemWaitCountAsync();
  if (store.resultErrorMessage !== "") {
    remindLightBoxSwitch.value = true;
    document.querySelector("body").classList.remove("loading");
    isLoading.value = false;
    return;
  }

  if (resultWorkflowItemWaitCountAsync.value.info.length !== 0) {
    for (let i in resultWorkflowItemWaitCountAsync.value.info) {
      waitCount.value =
        waitCount.value + resultWorkflowItemWaitCountAsync.value.info[i];
      switch (i) {
        case "clockAmendCount":
          workflowItemData.value.get("04")[1] =
            resultWorkflowItemWaitCountAsync.value.info[i];
          break;
        case "gooutCount":
          workflowItemData.value.get("08")[1] =
            resultWorkflowItemWaitCountAsync.value.info[i];
          break;
        case "leaveCount":
          workflowItemData.value.get("07")[1] =
            resultWorkflowItemWaitCountAsync.value.info[i];
          break;
        case "workOvertimeCount":
          workflowItemData.value.get("05")[1] =
            resultWorkflowItemWaitCountAsync.value.info[i];
          break;
        case "employeeCalendarCount":
          workflowItemData.value.get("09")[1] =
            resultWorkflowItemWaitCountAsync.value.info[i];
          break;
        case "employeeCount":
          workflowItemData.value.get("10")[1] =
            resultWorkflowItemWaitCountAsync.value.info[i];
          break;
        case "clockRecognition":
          workflowItemData.value.get("19")[1] =
            resultWorkflowItemWaitCountAsync.value.info[i];
          break;
        default:
          break;
      }
    }
  }

  // 再來抓所有公司的待簽核數量
  await actionGetWorkflowCancelWaitCountAsync();
  if (store.resultErrorMessage !== "") {
    remindLightBoxSwitch.value = true;
    document.querySelector("body").classList.remove("loading");
    isLoading.value = false;
    return;
  }

  if (resultWorkflowItemWaitCountAsync.value.info.length !== 0) {
    for (let i in resultWorkflowItemWaitCountAsync.value.info) {
      cancelWaitCount.value =
        cancelWaitCount.value + resultWorkflowItemWaitCountAsync.value.info[i];
      switch (i) {
        case "leaveCount":
          workflowItemData.value.get("11")[1] =
            resultWorkflowItemWaitCountAsync.value.info[i];
          break;
        case "workOvertimeCount":
          workflowItemData.value.get("12")[1] =
            resultWorkflowItemWaitCountAsync.value.info[i];
          break;
        case "gooutCount":
          workflowItemData.value.get("13")[1] =
            resultWorkflowItemWaitCountAsync.value.info[i];
          break;
        default:
          break;
      }
    }
  }
  document.querySelector("body").classList.remove("loading");
};

// 把待簽核數更新給導覽選單
const totalWaitCount = computed(() => {
  return waitCount.value + cancelWaitCount.value;
})
watch(totalWaitCount, (newValue) => {
  storeWorkflowItemWaitCounts.waitCounts.WorkflowItemList_waitCount = newValue;
})

// 取得日期年月
const getPrevYearMonth = (dateStr) => {
  if (!dateStr) return { year: null, month: null }

  const date = new Date(dateStr)

  let year = date.getFullYear()
  let month = date.getMonth() + 1

  month -= 1

  if (month === 0) {
    month = 12
    year -= 1
  }

  return { year, month }
}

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
        <button class="btn gray l_size" @click="lightBoxSwitch = false">
          取消
        </button>
      </div>
    </template>
  </LightBox>
  <LightBox :lightBoxSwitch="remindLightBoxSwitch" :small="true">
    <div class="light_remind_text normal">
      <img src="@/assets/img/icon/warning.svg" />
      <p>
        {{ store.resultErrorMessage }}
      </p>
    </div>
    <div class="btn_box jcc">
      <a href="javascript:;" class="btn deep l_size long_size" @click="remindLightBoxSwitch = false">
        關閉
      </a>
    </div>
  </LightBox>
  <LightBox :lightBoxSwitch="clockWhereData.clockWhereLightBoxSwitch" :small="false" :showCloseBtn="true"
    @closeLightBox="clockWhereData.clockWhereLightBoxSwitch = false">
    <p class="light_box_title">打卡地點</p>
    <div class="table_box inJump nomargin">
      <table>
        <thead>
          <tr>
            <th class="tc w_120">日期</th>
            <th class="tc">上班</th>
            <th class="tc">下班</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, id) in resultGooutAnywhere.infos" :key="id">
            <td data-name="日期" class="tc">
              {{
                item.clockDate
                  ? new Date(item.clockDate).toLocaleDateString()
                  : ""
              }}
            </td>
            <td data-name="上班" class="tc">
              <template v-if="item.clockId"><span class="c_main">{{ item.inLat }}</span> ,
                {{ item.inLng }}</template>
              <template v-else><span class="c_out">未打卡</span></template>
            </td>
            <td data-name="下班" class="tc">
              <template v-if="item.clockId"><span class="c_main">{{ item.outLat }}</span> ,
                {{ item.outLng }}</template>
              <template v-else><span class="c_out">未打卡</span></template>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </LightBox>

  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>

    <div class="tabs_box">
      <div class="papa_tab_box">
        <p class="papa_tab" :class="{ focus: onWhichPage === 'unchecked' }" @click="papaTabChange('unchecked')">
          <b>申請單簽核</b>
          <!-- <span
            v-if="data_workflowItem.totalCount && onWhichPage === 'unchecked'"
            class="count">
            {{
              data_workflowItem.totalCount > 99
                ? "99+"
                : data_workflowItem.totalCount
            }}
            </span> -->
          <span class="count"> {{ waitCount }} </span>
        </p>
        <p class="papa_tab" :class="{ focus: onWhichPage === 'cancel' }" @click="papaTabChange('cancel')">
          <b>註銷簽核</b>
          <span class="count"> {{ cancelWaitCount }} </span>
        </p>
        <p class="papa_tab" :class="{ focus: onWhichPage === 'approve' }" @click="papaTabChange('approve')">
          <b>簽核同意</b>
        </p>
        <p class="papa_tab" :class="{ focus: onWhichPage === 'reject' }" @click="papaTabChange('reject')">
          <b>簽核駁回</b>
        </p>
        <!-- <p
          class="papa_tab"
          :class="{ focus: onWhichPage === 'memory' }"
          @click="papaTabChange('memory')"
        >
          <b>簽核紀錄</b>
        </p> -->
      </div>

      <div class="child_tab_box">
        <template v-for="(item, id) in resultWorkflow.infos" :key="id">
          <template v-if="
            onWhichPage === 'cancel'
              ? item.workflowType === '11' ||
              item.workflowType === '12' ||
              item.workflowType === '13'
              : item.workflowType !== '11' &&
              item.workflowType !== '12' &&
              item.workflowType !== '13'
          ">
            <a href="javascript:;" class="child_tab" :class="{
              focus:
                getWorkflowItemWaitParams.workflowType === item.workflowType,
            }" @click="childTabChange(item.workflowType)">
              <span>{{ item.workflowTypeName }}</span>
              <b v-if="onWhichPage === 'unchecked' || onWhichPage === 'cancel'">{{
                workflowItemData.get(item.workflowType)
                  ? workflowItemData.get(item.workflowType)[1]
                  : 0
              }}</b>
            </a>
          </template>
        </template>
      </div>
    </div>

    <div class="tool_box">
      <div class="search_box">
        <div class="text_box has_icon date" v-if="getWorkflowItemWaitParams.workflowType !== '10'">
          <label class="text_main">
            <Datepicker class="date_picker_fit" :class="{ haveVal: getWorkflowItemWaitParams.searchStartDate }"
              week-start="0" locale="zh-TW" hideOffsetDates autoApply showNowButton nowButtonLabel="TODAY"
              :clearable="true" :enableTimePicker="false" :format="format"
              v-model="getWorkflowItemWaitParams.searchStartDate" @update:model-value="selectChangeEvent('date')">
              <template #input-icon>
                <ShowSvg name="date" />
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: getWorkflowItemWaitParams.searchStartDate }">開始時間</b>
          </label>
        </div>
        <div class="text_box has_icon date" v-if="getWorkflowItemWaitParams.workflowType !== '10'">
          <label class="text_main">
            <Datepicker class="date_picker_fit" :class="{ haveVal: getWorkflowItemWaitParams.searchEndDate }"
              week-start="0" locale="zh-TW" hideOffsetDates autoApply showNowButton nowButtonLabel="TODAY"
              :clearable="true" :enableTimePicker="false" :format="format"
              v-model="getWorkflowItemWaitParams.searchEndDate" :minDate="getWorkflowItemWaitParams.searchStartDate"
              @update:model-value="selectChangeEvent('date')">
              <template #input-icon>
                <ShowSvg name="date" />
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: getWorkflowItemWaitParams.searchEndDate }">結束時間</b>
          </label>
        </div>
        <div class="select_box l_size mobile_50" :class="{ m_rwd_0: dropdownDepartmentList.length < 1 }">
          <label class="select_main">
            <select required v-model="getWorkflowItemWaitParams.companyId" @change="selectChangeEvent('company')">
              <!-- <option value="" disabled>公司名稱</option> -->
              <option :value="null">
                全部{{
                  (onWhichPage === "unchecked" || onWhichPage === "cancel") &&
                    workflowItemData.size > 0
                    ? `(${workflowItemData.get(
                      getWorkflowItemWaitParams.workflowType
                    )[1]
                    })`
                    : null
                }}
              </option>
              <template v-for="(dropdownCompany, id) in resultDropdownCompany.infos" :key="id">
                <template v-if="getWorkflowItemWaitParams.workflowType === '04'">
                  <option :value="dropdownCompany.value">
                    {{ dropdownCompany.text
                    }}{{
                      onWhichPage === "unchecked" &&
                        companyWorkflowItemData.size > 0
                        ? `(${companyWorkflowItemData.get(dropdownCompany.value)
                          ?.clockAmendCount
                        })`
                        : null
                    }}
                  </option>
                </template>
                <template v-else-if="getWorkflowItemWaitParams.workflowType === '05'">
                  <option :value="dropdownCompany.value">
                    {{ dropdownCompany.text
                    }}{{
                      companyWorkflowItemData.size > 0
                        ? `(${companyWorkflowItemData.get(dropdownCompany.value)
                          ?.workOvertimeCount
                        })`
                        : null
                    }}
                  </option>
                </template>
                <template v-else-if="getWorkflowItemWaitParams.workflowType === '07'">
                  <option :value="dropdownCompany.value">
                    {{ dropdownCompany.text
                    }}{{
                      companyWorkflowItemData.size > 0
                        ? `(${companyWorkflowItemData.get(dropdownCompany.value)
                          ?.leaveCount
                        })`
                        : null
                    }}
                  </option>
                </template>
                <template v-else-if="getWorkflowItemWaitParams.workflowType === '08'">
                  <option :value="dropdownCompany.value">
                    {{ dropdownCompany.text
                    }}{{
                      companyWorkflowItemData.size > 0
                        ? `(${companyWorkflowItemData.get(dropdownCompany.value)
                          ?.gooutCount
                        })`
                        : null
                    }}
                  </option>
                </template>
                <template v-else-if="getWorkflowItemWaitParams.workflowType === '09'">
                  <option :value="dropdownCompany.value">
                    {{ dropdownCompany.text
                    }}{{
                      companyWorkflowItemData.size > 0
                        ? `(${companyWorkflowItemData.get(dropdownCompany.value)
                          ?.employeeCalendarCount
                        })`
                        : null
                    }}
                  </option>
                </template>
                <template v-else-if="getWorkflowItemWaitParams.workflowType === '10'">
                  <option :value="dropdownCompany.value">
                    {{ dropdownCompany.text
                    }}{{
                      companyWorkflowItemData.size > 0
                        ? `(${companyWorkflowItemData.get(dropdownCompany.value)
                          ?.employeeCount
                        })`
                        : null
                    }}
                  </option>
                </template>
                <template v-else-if="getWorkflowItemWaitParams.workflowType === '11'">
                  <option :value="dropdownCompany.value">
                    {{ dropdownCompany.text
                    }}{{
                      cancelCompanyWorkflowItemData.size > 0
                        ? `(${cancelCompanyWorkflowItemData.get(
                          dropdownCompany.value
                        )?.leaveCount
                        })`
                        : null
                    }}
                  </option>
                </template>
                <template v-else-if="getWorkflowItemWaitParams.workflowType === '12'">
                  <option :value="dropdownCompany.value">
                    {{ dropdownCompany.text
                    }}{{
                      cancelCompanyWorkflowItemData.size > 0
                        ? `(${cancelCompanyWorkflowItemData.get(
                          dropdownCompany.value
                        )?.workOvertimeCount
                        })`
                        : null
                    }}
                  </option>
                </template>
                <template v-else-if="getWorkflowItemWaitParams.workflowType === '13'">
                  <option :value="dropdownCompany.value">
                    {{ dropdownCompany.text
                    }}{{
                      cancelCompanyWorkflowItemData.size > 0
                        ? `(${cancelCompanyWorkflowItemData.get(
                          dropdownCompany.value
                        )?.gooutCount
                        })`
                        : null
                    }}
                  </option>
                </template>
                <template v-else-if="getWorkflowItemWaitParams.workflowType === '19'">
                  <option :value="dropdownCompany.value">
                    {{ dropdownCompany.text
                    }}{{
                      companyWorkflowItemData.size > 0
                        ? `(${companyWorkflowItemData.get(
                          dropdownCompany.value
                        )?.clockRecognition
                        })`
                        : null
                    }}
                  </option>
                </template>
              </template>
            </select>
            <b class="title">公司名稱</b>
            <ShowSvg name="arrow_b" />
          </label>
        </div>
        <template v-if="getWorkflowItemWaitParams.workflowType === '10'">
          <template v-for="(select, id) in dropdownDepartmentList" :key="id">
            <div class="select_box mobile_50" v-if="
              id === 0 ||
              (departmentNameSelect[id - 1] && departmentNameSelect[0])
            ">
              <label class="select_main">
                <select required v-model="departmentNameSelect[id]" @change="departmentEvent(departmentNameSelect[id])">
                  <option :value="null" v-if="id === 0">全部</option>
                  <option :value="null" v-else>無</option>
                  <template v-if="typeof select.length === 'number'" v-for="(dropdownDepartment, optionId) in select"
                    :key="id">
                    <option :value="dropdownDepartment.value" v-if="
                      dropdownDepartment.parentId ===
                      departmentNameSelect[id - 1]
                    ">
                      {{ dropdownDepartment.text }}
                    </option>
                  </template>
                  <template v-else>
                    <option :value="select.value">
                      {{ select.text }}
                    </option>
                  </template>
                </select>
                <b class="title">部門{{ id + 1 }}</b>
                <ShowSvg name="arrow_b" />
              </label>
            </div>
          </template>
        </template>
        <div class="select_box mobile_50" v-if="getWorkflowItemWaitParams.workflowType === '04'">
          <label class="select_main">
            <select required @change="selectChangeEvent()" v-model="getWorkflowItemWaitParams.clockAmendType">
              <option :value="null">全部</option>
              <option value="IN">上班卡</option>
              <option value="OUT">下班卡</option>
              <option value="ALL">全日</option>
            </select>
            <b class="title">卡別</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>

        <div class="select_box mobile_50" v-if="getWorkflowItemWaitParams.workflowType === '07'">
          <label class="select_main">
            <select required @change="selectChangeEvent()" v-model="getWorkflowItemWaitParams.leaveType">
              <option :value="null">全部</option>
              <template v-for="(item, id) in resultDropdownLeaveType" :key="id">
                <option :value="item?.value">
                  {{ item?.text }}
                </option>
              </template>
            </select>
            <b class="title">假別</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>

        <div class="select_box mobile_50" v-if="getWorkflowItemWaitParams.workflowType === '05'">
          <label class="select_main">
            <select required @change="selectChangeEvent()" v-model="getWorkflowItemWaitParams.payMethod">
              <option :value="null">全部</option>
              <template v-for="option in resultDropdownWorkOvertime?.infos" :key="option?.value">
                <option :value="option?.value">{{ option?.text }}</option>
              </template>
            </select>
            <b class="title">加班給付</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>

        <div class="select_box mobile_50" v-if="
          (onWhichPage === 'approve' || onWhichPage === 'reject') &&
          routeLimitEmployee?.isRead
        ">
          <label class="select_main">
            <select required @change="selectChangeEvent()" v-model="getWorkflowItemWaitParams.employeeId">
              <option :value="null">全部</option>
              <template v-for="(data, id) in resultEmployee?.infos">
                <option :value="data.employeeId" v-if="
                  getWorkflowItemWaitParams.companyId !== null
                    ? getWorkflowItemWaitParams.companyId === data.companyId
                    : true
                ">
                  {{ data.employeeName }}
                </option>
              </template>
            </select>
            <b class="title">員工姓名</b>
            <ShowSvg name="arrow_b"></ShowSvg>
          </label>
        </div>
      </div>
      <div v-show="(onWhichPage === 'unchecked' || onWhichPage === 'cancel') &&
        showButtons &&
        routeLimit.isUpdate &&
        actionIdList.length > 0
        " class="btn_box listUse">
        <Router-link to="#" class="btn search img_w16" @click="approveAllClick">
          <ShowSvg name="check" />
          <p>批次同意</p>
        </Router-link>
        <Router-link to="#" class="btn pink" @click="rejectAllClick">
          <ShowSvg name="delete" />
          <p>批次駁回</p>
        </Router-link>
      </div>
    </div>

    <template v-if="onWhichPage === 'cancel'">
      <!-- 註銷欄位都一樣 -->
      <div class="table_box scroll">
        <table>
          <thead>
            <tr>
              <th class="w_50" v-show="onWhichPage === 'cancel'">
                <label class="check_main in_table jcc">
                  <input type="checkbox" v-model="checkAllVal" @change="checkAll($event)" />
                  <b></b>
                  <!-- <span>全選</span> -->
                </label>
              </th>
              <th class="sort tc w_120">
                <span>
                  申請日期
                  <a href="javascript:;" class="sort">
                    <ShowSvg name="sort"></ShowSvg>
                  </a>
                </span>
              </th>
              <th class="sort">
                <span>
                  公司名稱
                  <a href="javascript:;" class="sort">
                    <ShowSvg name="sort"></ShowSvg>
                  </a>
                </span>
              </th>
              <th class="sort w_150 tc">
                <span>
                  申請人
                  <a href="javascript:;" class="sort">
                    <ShowSvg name="sort"></ShowSvg>
                  </a>
                </span>
              </th>
              <th class="sort w_100p">
                <span>
                  註銷理由
                  <a href="javascript:;" class="sort">
                    <ShowSvg name="sort"></ShowSvg>
                  </a>
                </span>
              </th>
              <th class="sort w_150" v-if="cancelFromToolsLimit() !== 'c0'">
                <span> 操作 </span>
              </th>
            </tr>
          </thead>
          <tbody v-if="!isLoading">
            <tr v-for="(data, id) in resultWorkflowItemWait.infos" :key="id">
              <td v-if="onWhichPage === 'cancel'" class="tc none_title">
                <label class="check_main in_table jcc">
                  <input type="checkbox" :value="data.workflowCancelDetailId" v-model="actionIdList" />
                  <b></b>
                </label>
              </td>
              <td data-name="申請日期" class="tc">
                {{
                  data.applyDate
                    ? dateFactory.dateFormatWithZero(new Date(data.applyDate))
                    : ""
                }}
              </td>
              <td data-name="公司名稱" class="keep">
                {{ data.applyCompanyName }}
              </td>
              <td data-name="申請人" class="keep tc">
                {{ data.applyEmployeeName }}
              </td>
              <td data-name="註銷理由" class="keep">
                {{ data.workflowCancelRemark }}
              </td>
              <td v-if="cancelFromToolsLimit() !== 'c0'" class="from_tools"
                :class="cancelFromToolsLimit(routeLimitCompensate?.isRead)">
                <div class="from_tools_box">
                  <Router-link v-if="getWorkflowItemWaitParams.workflowType === '11'" class="td_green" :to="{
                    name: 'DayOffCancelView',
                    params: {
                      itemId: data.oriItemId ?? 0,
                      cancelId: data.workflowCancelId ?? 0,
                      fromWorkflow:
                        onWhichPage === 'cancel'
                          ? data.workflowCancelDetailId
                          : -1,
                    },
                  }">
                    <ShowSvg name="detail"></ShowSvg>
                    檢視
                  </Router-link>
                  <Router-link v-if="getWorkflowItemWaitParams.workflowType === '12'" class="td_green" :to="{
                    name: 'OvertimeCancelView',
                    params: {
                      itemId: data.oriItemId ?? 0,
                      cancelId: data.workflowCancelId ?? 0,
                      fromWorkflow:
                        onWhichPage === 'cancel'
                          ? data.workflowCancelDetailId
                          : -1,
                    },
                  }">
                    <ShowSvg name="detail"></ShowSvg>
                    檢視
                  </Router-link>
                  <Router-link v-if="getWorkflowItemWaitParams.workflowType === '13'" class="td_green" :to="{
                    name: 'BusinessTripCancelView',
                    params: {
                      itemId: data.oriItemId ?? 0,
                      cancelId: data.workflowCancelId ?? 0,
                      fromWorkflow:
                        onWhichPage === 'cancel'
                          ? data.workflowCancelDetailId
                          : -1,
                    },
                  }">
                    <ShowSvg name="detail"></ShowSvg>
                    檢視
                  </Router-link>
                  <a v-show="onWhichPage === 'cancel' && routeLimit.isUpdate" href="javascript:;" class="td_tiffany"
                    @click="approveClick(data.workflowCancelDetailId)">
                    <ShowSvg name="check"></ShowSvg>
                    同意
                  </a>
                  <a v-show="onWhichPage === 'cancel' && routeLimit.isUpdate" href="javascript:;" class="td_red"
                    @click="rejectClick(data.workflowCancelDetailId)">
                    <ShowSvg name="delete"></ShowSvg>
                    駁回
                  </a>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <template v-else>
      <!-- 補卡 -->
      <template v-if="getWorkflowItemWaitParams.workflowType === '04'">
        <div class="table_box scroll" :class="{ noDataTable: resultWorkflowItemWait.infos?.length < 1 }">
          <table>
            <thead>
              <tr>
                <th class="w_50" v-show="onWhichPage === 'unchecked'">
                  <label class="check_main in_table jcc">
                    <input type="checkbox" v-model="checkAllVal" @change="checkAll($event)" />
                    <b></b>
                    <!-- <span>全選</span> -->
                  </label>
                </th>
                <th class="sort tc w_120">
                  <span>
                    申請日期
                    <a href="javascript:;" class="sort" @click="sort('applyDate', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort">
                  <span>
                    公司名稱
                    <a href="javascript:;" class="sort">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort w_120 tc">
                  <span>
                    申請人
                    <a href="javascript:;" class="sort" @click="sort('employeeName', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort tc w_120">
                  <span>
                    補卡日期
                    <a href="javascript:;" class="sort" @click="sort('shiftDate', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort tc w_100">
                  <span>
                    卡別
                    <a href="javascript:;" class="sort" @click="sort('clockAmendType', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort tc w_120">
                  <span>
                    補卡時間
                    <a href="javascript:;" class="sort" @click="sort('shiftDate', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="min_w_200">
                  <span>
                    申請說明
                    <!-- <a
                      href="javascript:;"
                      class="sort"
                      @click="sort('clockAmendRemark', $event)"
                    >
                      <ShowSvg name="sort"></ShowSvg>
                    </a> -->
                  </span>
                </th>
                <th v-show="onWhichPage !== 'unchecked'" class="tc w_120">
                  簽核日期
                </th>
                <th v-show="onWhichPage === 'reject'">駁回原因</th>
                <th v-if="fromToolsLimit(routeLimitCompensate?.isRead) !== 'c0'">
                  操作
                </th>
              </tr>
            </thead>
            <tbody v-if="!isLoading">
              <tr v-for="item in resultWorkflowItemWait.infos" :key="item.workflowItemDetailId">
                <!-- {{ item }} -->
                <td v-if="onWhichPage === 'unchecked'" class="tc none_title">
                  <label class="check_main in_table jcc">
                    <input type="checkbox" :value="item.workflowItemDetailId" v-model="actionIdList" />
                    <b></b>
                  </label>
                </td>
                <td data-name="申請日期" class="tc">
                  {{
                    `${item.applyDate
                      ? dateFactory.dateFormatWithZero(
                        new Date(item.applyDate)
                      )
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
                <td data-name="補卡日期" class="tc">
                  {{
                    `${item.applyDate
                      ? dateFactory.dateFormatWithZero(
                        new Date(item.clockDate)
                      )
                      : ""
                    }`
                  }}
                </td>
                <td data-name="卡別" class="tc" :class="{
                  c_main: item.clockAmendType == 'IN',
                }">
                  {{
                    item.clockAmendType === "OUT"
                      ? "下班卡"
                      : item.clockAmendType === "IN"
                        ? "上班卡"
                        : "全日"
                  }}
                </td>
                <td data-name="補卡時間" class="tc">
                  {{
                    `${item.shiftDate
                      ? dateFactory.timeFormatWithZeroDeleteSec(
                        new Date(item.shiftDate)
                      )
                      : ""
                    }`
                  }}
                </td>
                <td data-name="申請說明">
                  {{ item.clockAmendRemark }}
                </td>
                <td v-show="onWhichPage !== 'unchecked'" data-name="簽核日期" class="tc">
                  {{
                    `${item.applyDate
                      ? dateFactory.dateFormatWithZero(
                        new Date(item.confirmDate)
                      )
                      : ""
                    }`
                  }}
                </td>
                <td v-show="onWhichPage === 'reject'" data-name="駁回原因">
                  {{ item.rejectRemark }}
                </td>
                <td v-if="fromToolsLimit(routeLimitCompensate?.isRead) !== 'c0'" class="from_tools"
                  :class="fromToolsLimit(routeLimitCompensate?.isRead)">
                  <div class="from_tools_box">
                    <Router-link :to="{
                      name: 'CompensateView',
                      params: {
                        itemId: item.clockAmendId ?? 0,
                        fromWorkflow:
                          onWhichPage === 'unchecked'
                            ? item.workflowItemDetailId
                            : -1,
                      },
                    }" v-if="routeLimitCompensate?.isRead" class="td_green">
                      <ShowSvg name="detail"></ShowSvg>
                      檢視
                    </Router-link>
                    <a v-show="onWhichPage === 'unchecked' && routeLimit.isUpdate
                      " href="javascript:;" class="td_tiffany" @click="approveClick(item.workflowItemDetailId)">
                      <ShowSvg name="check"></ShowSvg>
                      同意
                    </a>
                    <a v-show="onWhichPage === 'unchecked' && routeLimit.isUpdate
                      " href="javascript:;" class="td_red" @click="rejectClick(item.workflowItemDetailId)">
                      <ShowSvg name="delete"></ShowSvg>
                      駁回
                    </a>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>

      <!-- 加班 -->
      <template v-if="getWorkflowItemWaitParams.workflowType === '05'">
        <div class="table_box scroll" :class="{ noDataTable: resultWorkflowItemWait.infos?.length < 1 }">
          <table>
            <thead>
              <tr>
                <th class="w_50" v-show="onWhichPage === 'unchecked'">
                  <label class="check_main in_table jcc">
                    <input type="checkbox" v-model="checkAllVal" @change="checkAll($event)" />
                    <b></b>
                    <!-- <span>全選</span> -->
                  </label>
                </th>
                <th class="tc w_120">
                  <span>
                    申請日期
                    <a href="javascript:;" class="sort" @click="sort('applyDate', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort">
                  <span>
                    公司名稱
                    <a href="javascript:;" class="sort">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="w_120 tc">
                  <span>
                    申請人
                    <a href="javascript:;" class="sort" @click="sort('employeeName', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="w_175">
                  <span>
                    給付方式
                    <a href="javascript:;" class="sort" @click="sort('payMethodName', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="tc w_175">
                  <span>
                    開始時間
                    <a href="javascript:;" class="sort" @click="sort('workOvertimeStartDate', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="tc w_175">
                  <span>
                    結束時間
                    <a href="javascript:;" class="sort" @click="sort('workOvertimeEndDate', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th v-show="onWhichPage !== 'unchecked'" class="tc w_120">
                  簽核日期
                </th>
                <th v-show="onWhichPage === 'reject'">駁回原因</th>
                <th v-if="fromToolsLimit(routeLimitOvertime?.isRead) !== 'c0'">
                  操作
                </th>
              </tr>
            </thead>
            <tbody v-if="!isLoading">
              <tr v-for="item in resultWorkflowItemWait.infos" :key="item.workflowItemDetailId">
                <!-- {{ item }} -->
                <td v-if="onWhichPage === 'unchecked'" class="tc none_title">
                  <label class="check_main in_table jcc">
                    <input type="checkbox" :value="item.workflowItemDetailId" v-model="actionIdList" />
                    <b></b>
                  </label>
                </td>
                <td data-name="申請日期" class="tc">
                  {{
                    `${item.applyDate
                      ? dateFactory.dateFormatWithZero(
                        new Date(item.applyDate)
                      )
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
                <td data-name="給付方式">
                  {{ item.payMethodName }}
                </td>
                <td data-name="開始時間" class="tc c_main">
                  {{
                    `${item.workOvertimeStartDate
                      ? dateFactory.dateFormatWithZero(
                        new Date(item.workOvertimeStartDate)
                      )
                      : ""
                    } ${item.workOvertimeStartDate
                      ? dateFactory.timeFormatWithZeroDeleteSec(
                        new Date(item.workOvertimeStartDate)
                      )
                      : ""
                    }`
                  }}
                </td>
                <td data-name="結束時間" class="tc">
                  {{
                    `${item.workOvertimeEndDate
                      ? dateFactory.dateFormatWithZero(
                        new Date(item.workOvertimeEndDate)
                      )
                      : ""
                    } ${item.workOvertimeEndDate
                      ? dateFactory.timeFormatWithZeroDeleteSec(
                        new Date(item.workOvertimeEndDate)
                      )
                      : ""
                    }`
                  }}
                </td>
                <td v-show="onWhichPage !== 'unchecked'" data-name="簽核日期" class="tc">
                  {{
                    dateFactory.dateFormatWithZero(new Date(item.confirmDate))
                  }}
                </td>
                <td v-show="onWhichPage === 'reject'" data-name="駁回原因">
                  {{ item.rejectRemark }}
                </td>
                <td v-if="fromToolsLimit(routeLimitOvertime?.isRead) !== 'c0'" class="from_tools"
                  :class="fromToolsLimit(routeLimitOvertime?.isRead)">
                  <div class="from_tools_box">
                    <Router-link :to="{
                      name: 'OvertimeView',
                      params: {
                        itemId: item.workOvertimeId ?? 0,
                        fromWorkflow:
                          onWhichPage === 'unchecked'
                            ? item.workflowItemDetailId
                            : -1,
                      },
                    }" v-if="routeLimitOvertime?.isRead" class="td_green">
                      <ShowSvg name="detail"></ShowSvg>
                      檢視
                    </Router-link>
                    <a v-show="onWhichPage === 'unchecked' && routeLimit.isUpdate
                      " href="javascript:;" class="td_tiffany" @click="approveClick(item.workflowItemDetailId)">
                      <ShowSvg name="check"></ShowSvg>
                      同意
                    </a>
                    <a v-show="onWhichPage === 'unchecked' && routeLimit.isUpdate
                      " href="javascript:;" class="td_red" @click="rejectClick(item.workflowItemDetailId)">
                      <ShowSvg name="delete"></ShowSvg>
                      駁回
                    </a>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>

      <!-- 請假 -->
      <template v-if="getWorkflowItemWaitParams.workflowType === '07'">
        <div class="table_box scroll" :class="{ noDataTable: resultWorkflowItemWait.infos?.length < 1 }">
          <table>
            <thead>
              <tr>
                <th class="w_50" v-show="onWhichPage === 'unchecked'">
                  <label class="check_main in_table jcc">
                    <input type="checkbox" v-model="checkAllVal" @change="checkAll($event)" />
                    <b></b>
                    <!-- <span>全選</span> -->
                  </label>
                </th>
                <th class="sort tc w_120">
                  <span>
                    申請日期
                    <a href="javascript:;" class="sort" @click="sort('applyDate', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort">
                  <span>
                    公司名稱
                    <a href="javascript:;" class="sort">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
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
                    假別
                    <a href="javascript:;" class="sort" @click="sort('leaveName', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort tc w_175">
                  <span>
                    開始時間
                    <a href="javascript:;" class="sort" @click="sort('leaveStartDate', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort tc w_175">
                  <span>
                    結束時間
                    <a href="javascript:;" class="sort" @click="sort('leaveEndDate', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th v-show="onWhichPage !== 'unchecked'" class="sort tc w_120">
                  <span>
                    簽核日期
                    <a href="javascript:;" class="sort" @click="sort('appointDate', $event)">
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
                <th v-if="fromToolsLimit(routeLimitDayOff?.isRead) !== 'c0'">
                  操作
                </th>
              </tr>
            </thead>
            <tbody v-if="!isLoading">
              <tr v-for="item in resultWorkflowItemWait.infos" :key="item.workflowItemDetailId">
                <!-- {{ item }} -->
                <td v-if="onWhichPage === 'unchecked'" class="tc none_title">
                  <label class="check_main in_table jcc">
                    <input type="checkbox" :value="item.workflowItemDetailId" v-model="actionIdList" />
                    <b></b>
                  </label>
                </td>
                <td data-name="申請日期" class="tc">
                  {{
                    `${item.applyDate
                      ? dateFactory.dateFormatWithZero(
                        new Date(item.applyDate)
                      )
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
                    `${item.leaveStartDate
                      ? dateFactory.dateFormatWithZero(
                        new Date(item.leaveStartDate)
                      )
                      : ""
                    } ${item.leaveStartDate
                      ? dateFactory.timeFormatWithZeroDeleteSec(
                        new Date(item.leaveStartDate)
                      )
                      : ""
                    }`
                  }}
                </td>
                <td data-name="結束時間" class="tc">
                  {{
                    `${item.leaveEndDate
                      ? dateFactory.dateFormatWithZero(
                        new Date(item.leaveEndDate)
                      )
                      : ""
                    } ${item.leaveEndDate
                      ? dateFactory.timeFormatWithZeroDeleteSec(
                        new Date(item.leaveEndDate)
                      )
                      : ""
                    }`
                  }}
                </td>
                <td v-show="onWhichPage !== 'unchecked'" data-name="簽核日期" class="tc">
                  {{
                    dateFactory.dateFormatWithZero(new Date(item.confirmDate))
                  }}
                </td>
                <td v-show="onWhichPage === 'reject'" data-name="駁回原因">
                  {{ item.rejectRemark }}
                </td>
                <td v-if="fromToolsLimit(routeLimitDayOff?.isRead) !== 'c0'" class="from_tools"
                  :class="fromToolsLimit(routeLimitDayOff?.isRead)">
                  <div class="from_tools_box">
                    <Router-link :to="{
                      name: 'DayOffView',
                      params: {
                        itemId: item.leaveId ?? 0,
                        fromWorkflow:
                          onWhichPage === 'unchecked'
                            ? item.workflowItemDetailId
                            : -1,
                      },
                    }" v-if="routeLimitDayOff?.isRead" class="td_green">
                      <ShowSvg name="detail"></ShowSvg>
                      檢視
                    </Router-link>
                    <a v-show="onWhichPage === 'unchecked' && routeLimit.isUpdate
                      " href="javascript:;" class="td_tiffany" @click="approveClick(item.workflowItemDetailId)">
                      <ShowSvg name="check"></ShowSvg>
                      同意
                    </a>
                    <a v-show="onWhichPage === 'unchecked' && routeLimit.isUpdate
                      " href="javascript:;" class="td_red" @click="rejectClick(item.workflowItemDetailId)">
                      <ShowSvg name="delete"></ShowSvg>
                      駁回
                    </a>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>

      <!-- 外出 -->
      <template v-if="getWorkflowItemWaitParams.workflowType === '08'">
        <div class="table_box scroll" :class="{ noDataTable: resultWorkflowItemWait.infos?.length < 1 }">
          <table>
            <thead>
              <tr>
                <th class="w_50" v-show="onWhichPage === 'unchecked'">
                  <label class="check_main in_table jcc">
                    <input type="checkbox" v-model="checkAllVal" @change="checkAll($event)" />
                    <b></b>
                    <!-- <span>全選</span> -->
                  </label>
                </th>
                <th class="sort tc w_120">
                  <span>
                    申請日期
                    <a href="javascript:;" class="sort" @click="sort('applyDate', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort">
                  <span>
                    公司名稱
                    <a href="javascript:;" class="sort">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort w_120 tc">
                  <span>
                    申請人
                    <a href="javascript:;" class="sort" @click="sort('employeeName', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort tc w_175">
                  <span>
                    開始時間
                    <a href="javascript:;" class="sort" @click="sort('gooutStartDate', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort tc w_175">
                  <span>
                    結束時間
                    <a href="javascript:;" class="sort" @click="sort('gooutEndDate', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort">
                  <span>
                    外出地點
                    <a href="javascript:;" class="sort" @click="sort('gooutAddress', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th v-show="onWhichPage === 'approve' && clockWhereData.isClockAnywhere
                  " class="tc w_120">
                  打卡地點
                </th>
                <th v-show="onWhichPage !== 'unchecked'" class="sort tc w_120">
                  <span>
                    簽核日期
                    <a href="javascript:;" class="sort" @click="sort('appointDate', $event)">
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
                <th v-if="fromToolsLimit(routeLimitBusinessTrip?.isRead) !== 'c0'">
                  操作
                </th>
              </tr>
            </thead>
            <tbody v-if="!isLoading">
              <tr v-for="item in resultWorkflowItemWait.infos" :key="item.workflowItemDetailId">
                <!-- {{ item }} -->
                <td v-if="onWhichPage === 'unchecked'" class="tc none_title">
                  <label class="check_main in_table jcc">
                    <input type="checkbox" :value="item.workflowItemDetailId" v-model="actionIdList" />
                    <b></b>
                  </label>
                </td>
                <td data-name="申請日期" class="tc">
                  {{
                    `${item.applyDate
                      ? dateFactory.dateFormatWithZero(
                        new Date(item.applyDate)
                      )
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
                <td data-name="開始時間" class="tc c_main">
                  {{
                    `${item.gooutStartDate
                      ? dateFactory.dateFormatWithZero(
                        new Date(item.gooutStartDate)
                      )
                      : ""
                    } ${item.gooutStartDate
                      ? dateFactory.timeFormatWithZeroDeleteSec(
                        new Date(item.gooutStartDate)
                      )
                      : ""
                    }`
                  }}
                </td>
                <td data-name="結束時間" class="tc">
                  {{
                    `${item.gooutEndDate
                      ? dateFactory.dateFormatWithZero(
                        new Date(item.gooutEndDate)
                      )
                      : ""
                    } ${item.gooutEndDate
                      ? dateFactory.timeFormatWithZeroDeleteSec(
                        new Date(item.gooutEndDate)
                      )
                      : ""
                    }`
                  }}
                </td>
                <td data-name="外出地點" :class="{ d_rwd_none: !item.gooutAddress }">
                  {{ item.gooutAddress }}
                </td>
                <td data-name="打卡地點" v-show="onWhichPage === 'approve' && clockWhereData.isClockAnywhere
                  " class="tc">
                  <a v-if="item.isClockAnywhere" @click="clockWhereData.getClockWhere(item.gooutId)"
                    href="javascript:;">
                    <ShowSvg name="preview"></ShowSvg>
                  </a>
                </td>
                <td v-show="onWhichPage !== 'unchecked'" data-name="簽核日期" class="tc">
                  {{
                    dateFactory.dateFormatWithZero(new Date(item.confirmDate))
                  }}
                </td>
                <td v-show="onWhichPage === 'reject'" data-name="駁回原因">
                  {{ item.rejectRemark }}
                </td>
                <td v-if="fromToolsLimit(routeLimitBusinessTrip?.isRead) !== 'c0'" class="from_tools"
                  :class="fromToolsLimit(routeLimitBusinessTrip?.isRead)">
                  <div class="from_tools_box">
                    <Router-link :to="{
                      name: 'BusinessTripView',
                      params: {
                        itemId: item.gooutId ?? 0,
                        fromWorkflow:
                          onWhichPage === 'unchecked'
                            ? item.workflowItemDetailId
                            : -1,
                      },
                    }" v-if="routeLimitBusinessTrip?.isRead" class="td_green">
                      <ShowSvg name="detail"></ShowSvg>
                      檢視
                    </Router-link>
                    <a v-show="onWhichPage === 'unchecked' && routeLimit.isUpdate
                      " href="javascript:;" class="td_tiffany" @click="approveClick(item.workflowItemDetailId)">
                      <ShowSvg name="check"></ShowSvg>
                      同意
                    </a>
                    <a v-show="onWhichPage === 'unchecked' && routeLimit.isUpdate
                      " href="javascript:;" class="td_red" @click="rejectClick(item.workflowItemDetailId)">
                      <ShowSvg name="delete"></ShowSvg>
                      駁回
                    </a>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>

      <!-- 自行排休 -->
      <template v-if="getWorkflowItemWaitParams.workflowType === '09'">
        <div class="table_box scroll" :class="{ noDataTable: resultWorkflowItemWait.infos?.length < 1 }">
          <table>
            <thead>
              <tr>
                <th class="w_50" v-show="onWhichPage === 'unchecked'">
                  <label class="check_main in_table jcc">
                    <input type="checkbox" v-model="checkAllVal" @change="checkAll($event)" />
                    <b></b>
                    <!-- <span>全選</span> -->
                  </label>
                </th>
                <th class="sort tc w_120">
                  <span>
                    申請日期
                    <a href="javascript:;" class="sort" @click="sort('applyDate', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort">
                  <span>
                    公司名稱
                    <a href="javascript:;" class="sort">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort w_120 tc">
                  <span>
                    申請人
                    <a href="javascript:;" class="sort" @click="sort('employeeName', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort tc w_120">
                  <span>
                    排休日期
                    <a href="javascript:;" class="sort" @click="sort('createCalendarDate', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort tc w_120">
                  <span>
                    開始時間
                    <a href="javascript:;" class="sort" @click="sort('startDate', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort tc w_120">
                  <span>
                    結束時間
                    <a href="javascript:;" class="sort" @click="sort('endDate', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th v-show="onWhichPage !== 'unchecked'" class="sort tc w_120">
                  <span>
                    簽核日期
                    <a href="javascript:;" class="sort" @click="sort('appointDate', $event)">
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
                <th v-if="fromToolsLimit(routeLimitHoliday?.isRead) !== 'c0'">
                  操作
                </th>
              </tr>
            </thead>
            <tbody v-if="!isLoading">
              <tr v-for="item in resultWorkflowItemWait.infos" :key="item.workflowItemDetailId">
                <!-- {{ item }} -->
                <td v-if="onWhichPage === 'unchecked'" class="tc none_title">
                  <label class="check_main in_table jcc">
                    <input type="checkbox" :value="item.workflowItemDetailId" v-model="actionIdList" />
                    <b></b>
                  </label>
                </td>
                <td data-name="申請日期" class="tc">
                  {{
                    `${item.applyDate
                      ? dateFactory.dateFormatWithZero(
                        new Date(item.applyDate)
                      )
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
                <td data-name="排休日期" class="tc">
                  {{
                    `${item.createCalendarDate
                      ? dateFactory.dateFormatWithZero(
                        new Date(item.createCalendarDate)
                      )
                      : ""
                    }`
                  }}
                </td>
                <td data-name="開始時間" class="tc c_main">
                  {{
                    `${item.startDate
                      ? dateFactory.dateFormatWithZero(
                        new Date(item.startDate)
                      )
                      : ""
                    }`
                  }}
                </td>
                <td data-name="結束時間" class="tc">
                  {{
                    `${item.endDate
                      ? dateFactory.dateFormatWithZero(new Date(item.endDate))
                      : ""
                    }`
                  }}
                </td>
                <td v-show="onWhichPage !== 'unchecked'" data-name="簽核日期" class="tc">
                  {{
                    dateFactory.dateFormatWithZero(new Date(item.confirmDate))
                  }}
                </td>
                <td v-show="onWhichPage === 'reject'" data-name="駁回原因">
                  {{ item.rejectRemark }}
                </td>
                <td v-if="fromToolsLimit(routeLimitHoliday?.isRead) !== 'c0'" class="from_tools"
                  :class="fromToolsLimit(routeLimitHoliday?.isRead)">
                  <div class="from_tools_box">
                    <Router-link :to="{
                      name: 'HolidayWorkflowItemView',
                      params: {
                        applyId: item.employeeCalendarId ?? 0,
                        itemId: item.workflowItemId ?? 0,
                        fromWorkflow:
                          onWhichPage === 'unchecked'
                            ? item.workflowItemDetailId
                            : -1,
                      },
                    }" v-if="routeLimitHoliday?.isRead" class="td_green">
                      <ShowSvg name="detail"></ShowSvg>
                      檢視
                    </Router-link>
                    <a v-show="onWhichPage === 'unchecked' && routeLimit.isUpdate
                      " href="javascript:;" class="td_tiffany" @click="approveClick(item.workflowItemDetailId)">
                      <ShowSvg name="check"></ShowSvg>
                      同意
                    </a>
                    <a v-show="onWhichPage === 'unchecked' && routeLimit.isUpdate
                      " href="javascript:;" class="td_red" @click="rejectClick(item.workflowItemDetailId)">
                      <ShowSvg name="delete"></ShowSvg>
                      駁回
                    </a>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>

      <!-- 帳號 -->
      <template v-if="getWorkflowItemWaitParams.workflowType === '10'">
        <div class="table_box scroll w_50" :class="{ noDataTable: resultWorkflowItemWait.infos?.length < 1 }">
          <table>
            <thead>
              <tr>
                <th class="w_50" v-show="onWhichPage === 'unchecked'">
                  <label class="check_main in_table jcc">
                    <input type="checkbox" v-model="checkAllVal" @change="checkAll($event)" />
                    <b></b>
                    <!-- <span>全選</span> -->
                  </label>
                </th>
                <th class="sort tc w_120">
                  <span>
                    申請日期
                    <a href="javascript:;" class="sort" @click="sort('applyDate', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort">
                  <span>
                    公司名稱
                    <a href="javascript:;" class="sort">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort w_120 tc">
                  <span>
                    申請人
                    <a href="javascript:;" class="sort" @click="sort('employeeName', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort tc w_120">
                  <span>
                    到職日期
                    <a href="javascript:;" class="sort" @click="sort('startDate', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort">
                  <span>
                    員編
                    <a href="javascript:;" class="sort" @click="sort('employeeCode', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort w_150">
                  <span>
                    姓名
                    <a href="javascript:;" class="sort" @click="sort('employeeName', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort w_150">
                  <span>
                    部門
                    <a href="javascript:;" class="sort" @click="sort('departmentName', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort w_150">
                  <span>
                    職稱
                    <a href="javascript:;" class="sort" @click="sort('jobTitle', $event)">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th v-show="onWhichPage !== 'unchecked'" class="sort tc w_120">
                  <span>
                    簽核日期
                    <a href="javascript:;" class="sort" @click="sort('appointDate', $event)">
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
                <th v-if="fromToolsLimit(routeLimitEmployee?.isRead) !== 'c0'">
                  操作
                </th>
              </tr>
            </thead>
            <tbody v-if="!isLoading">
              <tr v-for="item in resultWorkflowItemWait.infos" :key="item.workflowItemDetailId">
                <!-- {{ item }} -->
                <td v-if="onWhichPage === 'unchecked'" class="tc none_title">
                  <label class="check_main in_table jcc">
                    <input type="checkbox" :value="item.workflowItemDetailId" v-model="actionIdList" />
                    <b></b>
                  </label>
                </td>
                <td data-name="申請日期" class="tc">
                  {{
                    `${item.applyDate
                      ? dateFactory.dateFormatWithZero(
                        new Date(item.applyDate)
                      )
                      : ""
                    }`
                  }}
                </td>
                <td data-name="公司名稱" class="keep">
                  {{ item.companyName }}
                </td>
                <td data-name="申請人" class="keep tc">
                  {{ item.createUser }}
                </td>
                <td data-name="到職日期" class="tc">
                  {{
                    `${item.startDate
                      ? dateFactory.dateFormatWithZero(
                        new Date(item.startDate)
                      )
                      : ""
                    }`
                  }}
                </td>
                <td data-name="員編">
                  {{ item.employeeCode }}
                </td>
                <td data-name="姓名" class="keep">
                  {{ item.employeeName }}
                </td>
                <td data-name="部門">
                  {{ item.departmentName }}
                </td>
                <td data-name="職稱">
                  {{ item.jobTitle }}
                </td>
                <td v-show="onWhichPage !== 'unchecked'" data-name="簽核日期" class="tc">
                  {{
                    dateFactory.dateFormatWithZero(new Date(item.confirmDate))
                  }}
                </td>
                <td v-show="onWhichPage === 'reject'" data-name="駁回原因">
                  {{ item.rejectRemark }}
                </td>
                <td v-if="fromToolsLimit(routeLimitEmployee?.isRead) !== 'c0'" class="from_tools"
                  :class="fromToolsLimit(routeLimitEmployee?.isRead)">
                  <div class="from_tools_box">
                    <Router-link :to="{
                      name: 'EmployeeWorkflowItemView',
                      params: {
                        applyId: item.employeeApplyId ?? 0,
                        itemId: item.workflowItemId ?? 0,
                        companyId: item.companyId ?? 0,
                        fromWorkflow:
                          onWhichPage === 'unchecked'
                            ? item.workflowItemDetailId
                            : -1,
                      },
                    }" v-if="routeLimitEmployee?.isRead" class="td_green">
                      <ShowSvg name="detail"></ShowSvg>
                      檢視
                    </Router-link>
                    <a v-show="onWhichPage === 'unchecked' && routeLimit.isUpdate
                      " href="javascript:;" class="td_tiffany" @click="approveClick(item.workflowItemDetailId)">
                      <ShowSvg name="check"></ShowSvg>
                      同意
                    </a>
                    <a v-show="onWhichPage === 'unchecked' && routeLimit.isUpdate
                      " href="javascript:;" class="td_red" @click="rejectClick(item.workflowItemDetailId)">
                      <ShowSvg name="delete"></ShowSvg>
                      駁回
                    </a>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>

      <!-- 工時 -->
      <template v-if="getWorkflowItemWaitParams.workflowType === '19'">
        <div class="table_box scroll" :class="{ noDataTable: resultWorkflowItemWait.infos?.length < 1 }">
          <table>
            <thead>
              <tr>
                <th class="w_50" v-show="onWhichPage === 'unchecked'">
                  <label class="check_main in_table jcc">
                    <input type="checkbox" v-model="checkAllVal" @change="checkAll($event)" />
                    <b></b>
                  </label>
                </th>
                <th class="sort tc w_120">
                  <span>
                    申請日期
                    <a href="javascript:;" class="sort">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort">
                  <span>
                    公司名稱
                    <a href="javascript:;" class="sort">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort tc">
                  <span>
                    申請人
                    <a href="javascript:;" class="sort">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th class="sort tc">
                  <span>
                    人員名稱
                    <a href="javascript:;" class="sort">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th v-show="onWhichPage !== 'unchecked'" class="sort tc">
                  <span>
                    簽核日期
                    <a href="javascript:;" class="sort">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th v-show="onWhichPage === 'reject'" class="sort">
                  <span>
                    駁回原因
                    <a href="javascript:;" class="sort">
                      <ShowSvg name="sort"></ShowSvg>
                    </a>
                  </span>
                </th>
                <th v-if="routeLimit.isUpdate || onWhichPage !== 'unchecked'">
                  操作
                </th>
              </tr>
            </thead>

            <tbody v-if="!isLoading && resultWorkflowItemWait.infos?.length > 0">

              <tr v-for="item in resultWorkflowItemWait.infos" :key="item.workflowItemDetailId">
                <td v-if="onWhichPage === 'unchecked'" class="tc none_title">
                  <label class="check_main in_table jcc">
                    <input type="checkbox" :value="item.workflowItemDetailId" v-model="actionIdList" />
                    <b></b>
                  </label>
                </td>

                <td data-name="申請日期" class="tc">
                  {{
                    item.applyDate
                      ? dateFactory.dateFormatWithZero(new Date(item.applyDate))
                      : ""
                  }}
                </td>

                <td data-name="公司名稱" class="keep">
                  {{ item.companyName || "-" }}
                </td>

                <td data-name="申請人" class="keep tc">
                  {{ item.applyEmployeeName || item.employeeName || "-" }}
                </td>

                <td data-name="人員名稱" class="keep tc">
                  {{ item.targetEmployeeName || item.employeeName || "-" }}
                </td>

                <td v-show="onWhichPage !== 'unchecked'" data-name="簽核日期" class="tc">
                  {{
                    item.confirmDate
                      ? dateFactory.dateFormatWithZero(new Date(item.confirmDate))
                      : ""
                  }}
                </td>

                <td v-show="onWhichPage === 'reject'" data-name="駁回原因">
                  {{ item.rejectRemark || "-" }}
                </td>

                <td class="from_tools">
                  <div class="from_tools_box approveWorking">
                    <Router-link :to="{
                      name: 'TimeAdjustmentRecordView',
                      params: {
                        from: 'review',
                      },
                      query: {
                        employeeId: item.employeeId,
                        ...getPrevYearMonth(item.applyDate),
                        companyId: item.companyId,
                        departmentId: item.departmentId,
                      },
                    }" class="td_green">
                      <ShowSvg name="detail" />
                      檢視
                    </Router-link>

                    <a v-show="onWhichPage === 'unchecked' && routeLimit.isUpdate" href="javascript:;"
                      class="td_tiffany" @click="approveClick(item.workflowItemDetailId)">
                      <ShowSvg name="check"></ShowSvg>
                      同意
                    </a>
                    <a v-show="onWhichPage === 'unchecked' && routeLimit.isUpdate" href="javascript:;" class="td_red"
                      @click="rejectClick(item.workflowItemDetailId)">
                      <ShowSvg name="delete"></ShowSvg>
                      駁回
                    </a>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>

    </template>

    <div v-if="resultWorkflowItemWait.infos?.length === 0" class="noDataText"></div>

    <Pagination v-if="resultWorkflowItemWait.totalCount > 0 || onWhichPage !== 'cancel'"
      :currentPage="getWorkflowItemWaitParams.currentPage" :pageSize="getWorkflowItemWaitParams.pageSize"
      :totalCount="resultWorkflowItemWait.totalCount" @pageChange="pageChange" @pageSizeChange="pageSizeChange" />
  </div>
</template>
