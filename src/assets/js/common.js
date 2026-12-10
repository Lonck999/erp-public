import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreWorkflowItem } from "@/store/workflowItem";
import { storeToRefs } from "pinia";
import { ref, onMounted, onUnmounted, computed, watch } from "vue";
import axios from "axios";

const commonStore = useStoreDropdowns();
const { actionGetMenusAsync } = commonStore;
const { resultMenu } = storeToRefs(commonStore);
const workflowStore = useStoreWorkflowItem();

export const routeRaw = ref(JSON.parse(localStorage.getItem("route")) || []);

export const format = (date) => {
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  return `${year}/${month}/${day}`;
};

// googleAPI定位
export const useGeolocation = () => {
  const coords = ref({
    latitude: 0,
    longitude: 0,
  });
  const isSupported = "navigator" in window && "geolocation" in navigator;
  let watcher = null;

  onMounted(() => {
    if (isSupported) {
      watcher = navigator.geolocation.watchPosition((position) => {
        coords.value = position.coords;
      });
    }
  });

  onUnmounted(() => {
    if (watcher) {
      navigator.geolocation.clearWatch(watcher);
    }
  });

  return { coords, isSupported };
};

// 檔案轉base64
export const getBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const render = new FileReader();
    render.readAsDataURL(file);
    render.onload = () => resolve(render.result);
    render.onerror = (error) => reject(error);
  });
};

// base64轉檔案下載路徑
export const getFile = (dataUrl, situation = "download") => {
  let arr = dataUrl.split(",");
  let mime = arr[0].match(/:(.*?);/)[1];
  let bstr = atob(arr[1]);
  let n = bstr.length;
  let u8arr = new Uint8Array(n);
  while (n--) u8arr[n] = bstr.charCodeAt(n);
  return situation === "download"
    ? URL.createObjectURL(new Blob([u8arr], { type: mime }))
    : blobToFile(new Blob([u8arr]), "");
  // return blobToFile(new Blob([u8arr], { type: mime }),"fileName");
};

// blob轉file
export const blobToFile = (theBlob, fileName) => {
  theBlob.lastModifiedDate = new Date();
  theBlob.name = fileName;
  let file = new File([theBlob], fileName, {
    type: theBlob.type,
  });
  return file;
};

// 數字加上千分位
export const thousandTrans = (num) => {
  return Number(num)
    ?.toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

// input number only
export const numberOnly = (event, lengthLimit = Infinity) => {
  const keysAllowed = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "."];
  const keyPressed = event.key;

  if (
    !keysAllowed.includes(keyPressed) ||
    event.target.value.length >= lengthLimit
  ) {
    event.preventDefault();
  }
};

// input number only no dot
export const numberOnlyNoDot = (event, lengthLimit = Infinity) => {
  const keysAllowed = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
  const keyPressed = event.key;

  if (
    !keysAllowed.includes(keyPressed) ||
    event.target.value.length >= lengthLimit
  ) {
    event.preventDefault();
  }
};

// 只可輸入數字，開頭為0會自動刪除(單個0除外)
export const numberOnlyNonZeroFirst = (event) => {
  const input = event.target.value + event.key;

  if (!/^\d+$/.test(input) || (input.length > 1 && input.startsWith("0"))) {
    event.preventDefault();
  }

  if (event.target.value.startsWith("0") && event.target.value.length === 1) {
    event.target.value = event.key;
    event.preventDefault();
  }
};

// 日期補0
export const dateFactory = {
  zero: (e) => (e < 10 ? `0${e}` : e),
  dateFormatWithZero: (e) =>
    `${dateFactory.zero(e.getFullYear())}/${dateFactory.zero(
      e.getMonth() + 1
    )}/${dateFactory.zero(e.getDate())}`,
  timeFormatWithZero: (e) =>
    `${dateFactory.zero(e.getHours())}:${dateFactory.zero(
      e.getMinutes()
    )}:${dateFactory.zero(e.getSeconds())}`,
  timeFormatWithZeroDeleteSec: (e) =>
    `${dateFactory.zero(e.getHours())}:${dateFactory.zero(e.getMinutes())}`,
  chineseDay: (e) => {
    const cnDay = ["日", "一", "二", "三", "四", "五", "六"];
    return cnDay[e];
  },
};
// route refresh
export const routeRefresh = async () => {
  await actionGetMenusAsync();
  const menus = resultMenu.value?.infos || [];
  localStorage.setItem("route", JSON.stringify(menus));
  routeRaw.value = menus;
  // localStorage.setItem("route", JSON.stringify(resultMenu.value.infos));
};

export const clearRoute = () => {
  localStorage.removeItem("route");
  routeRaw.value = []; // 登出時清空，畫面立刻更新
};

export const routeInfo = computed(() => {
  // const raw = JSON.parse(localStorage.getItem("route"));
  const raw = Array.isArray(routeRaw.value) ? routeRaw.value : [];

  const sorted = [];

  raw.forEach((item) => {
    sorted.push(item);
    if (Array.isArray(item.subMenus) && item.subMenus.length) {
      item.subMenus.forEach((sub) => sorted.push(sub));
    }
  });

  // raw.map((item) => {
  //   sorted.push(item);

  //   if (!!item.subMenus.length) {
  //     item.subMenus.map((sub) => sorted.push(sub));
  //     item.subMenus = [];
  //   }
  // });

  return sorted;
});

export const fakePostDataCreate = (apiPath, param) => {
  return axios.post(apiPath, param);
};

export const applyEvent = async (isApprove, id, content, isCancel) => {
  if (isApprove) {
    workflowStore.param_approveWorkflowItem.workflowItemDetailId = [
      parseInt(id),
    ];
    return (await isCancel)
      ? workflowStore.postWorkflowCancelApproveAsync()
      : workflowStore.postApproveWorkflowItem();
  } else {
    workflowStore.param_rejectWorkflowItem.workflowItemDetailId = [
      parseInt(id),
    ];
    workflowStore.param_rejectWorkflowItem.rejectRemark = content;
    return (await isCancel)
      ? workflowStore.postWorkflowCancelRejectAsync()
      : workflowStore.postRejectWorkflowItem();
  }
};

export const resetEvent = async (unitName) => {
  switch (unitName) {
    case "employee":
      const employeeStoreList = await Promise.all([
        import("@/store/employee"),
        import("@/store/dropdowns"),
        import("@/store/workflowItem"),
        import("@/store/employeeLeave"),
        import("@/store/companyOptionDetail"),
        import("@/store/companyLeave"),
      ]);

      const employeeStoreEmployee = employeeStoreList[0]?.useStoreEmployee();
      const employeeStoreDropdowns = employeeStoreList[1]?.useStoreDropdowns();
      const employeeStoreWorkflowItem =
        employeeStoreList[2]?.useStoreWorkflowItem();
      const employeeStoreEmployeeLeave =
        employeeStoreList[3]?.useStoreEmployeeLeave();
      const employeeStoreCompanyOption =
        employeeStoreList[4]?.useStoreCompanyOption();
      const employeeStoreCompanyLeave =
        employeeStoreList[5]?.useStoreCompanyLeave();

      employeeStoreEmployee.$reset();
      employeeStoreDropdowns.$reset();
      employeeStoreWorkflowItem.$reset();
      employeeStoreEmployeeLeave.$reset();
      employeeStoreCompanyOption.$reset();
      employeeStoreCompanyLeave.$reset();
      break;
    case "compensate":
      const compensateStoreList = await Promise.all([
        import("@/store/clock"),
        import("@/store/workflowItem"),
        import("@/store/employee"),
        import("@/store/checkIn"),
      ]);

      const compensateStoreClock = compensateStoreList[0]?.useStoreClock();
      const compensateStoreWorkflowItem =
        compensateStoreList[1]?.useStoreWorkflowItem();
      const compensateStoreEmployee =
        compensateStoreList[2]?.useStoreEmployee();
      const compensateStoreCheckIn = compensateStoreList[3]?.useStoreCheckIn();

      compensateStoreClock.$reset();
      compensateStoreWorkflowItem.$reset();
      compensateStoreEmployee.$reset();
      compensateStoreCheckIn.$reset();
      break;
    case "dayOff":
      const dayOffStoreList = await Promise.all([
        import("@/store/leave"),
        import("@/store/dropdowns"),
        import("@/store/companyLeave"),
        import("@/store/workflowItem"),
        import("@/store/employee"),
        import("@/store/attendance"),
        import("@/store/workflowCancel"),
        import("@/store/companyCalendar"),
      ]);

      const dayOffStoreLeave = dayOffStoreList[0]?.useStoreLeave();
      const dayOffStoreDropdowns = dayOffStoreList[1]?.useStoreDropdowns();
      const dayOffStoreCompanyLeave =
        dayOffStoreList[2]?.useStoreCompanyLeave();
      const dayOffStoreWorkflowItem =
        dayOffStoreList[3]?.useStoreWorkflowItem();
      const dayOffStoreEmployee = dayOffStoreList[4]?.useStoreEmployee();
      const dayOffStoreAttendance = dayOffStoreList[5]?.useStoreAttendance();
      const dayOffStoreWorkflowCancel =
        dayOffStoreList[6]?.useStoreWorkflowCancel();
      const dayOffStoreCompanyCalendar =
        dayOffStoreList[7]?.useStoreCompanyCalendar();

      dayOffStoreLeave.$reset();
      dayOffStoreDropdowns.$reset();
      dayOffStoreCompanyLeave.$reset();
      dayOffStoreWorkflowItem.$reset();
      dayOffStoreEmployee.$reset();
      dayOffStoreAttendance.$reset();
      dayOffStoreWorkflowCancel.$reset();
      dayOffStoreCompanyCalendar.$reset();
      break;
    case "businessTrip":
      const businessTripStoreList = await Promise.all([
        import("@/store/BusinessTrip"),
        import("@/store/dropdowns"),
        import("@/store/checkIn"),
        import("@/store/workflowItem"),
        import("@/store/workflowCancel"),
      ]);

      const businessTripStoreGoOut = businessTripStoreList[0]?.useStoreGoOut();
      const businessTripStoreDropdowns =
        businessTripStoreList[1]?.useStoreDropdowns();
      const businessTripStoreCheckIn =
        businessTripStoreList[2]?.useStoreCheckIn();
      const businessTripStoreWorkflowItem =
        businessTripStoreList[3]?.useStoreWorkflowItem();
      const businessTripStoreWorkflowCancel =
        businessTripStoreList[4]?.useStoreWorkflowCancel();

      businessTripStoreGoOut.$reset();
      businessTripStoreDropdowns.$reset();
      businessTripStoreCheckIn.$reset();
      businessTripStoreWorkflowItem.$reset();
      businessTripStoreWorkflowCancel.$reset();
      break;
    case "overtime":
      const overtimeStoreList = await Promise.all([
        import("@/store/overtime"),
        import("@/store/dropdowns"),
        import("@/store/workflowItem"),
        import("@/store/workflowCancel"),
      ]);

      const overtimeStoreOvertime = overtimeStoreList[0]?.useStoreOverTime();
      const overtimeStoreDropdowns = overtimeStoreList[1]?.useStoreDropdowns();
      const overtimeStoreWorkflowItem =
        overtimeStoreList[2]?.useStoreWorkflowItem();
      const overtimeStoreWorkflowCancel =
        overtimeStoreList[3]?.useStoreWorkflowCancel();

      overtimeStoreOvertime.$reset();
      overtimeStoreDropdowns.$reset();
      overtimeStoreWorkflowItem.$reset();
      overtimeStoreWorkflowCancel.$reset();
      break;
    case "salary":
      const salaryStoreList = await Promise.all([
        import("@/store/employee"),
        import("@/store/employeeSalary"),
        import("@/store/dropdowns"),
        import("@/store/company"),
      ]);

      const salaryStoreEmployee = salaryStoreList[0]?.useStoreEmployee();
      const salaryStoreEmployeeSalary =
        salaryStoreList[1]?.useStoreEmployeeSalary();
      const salaryStoreDropdowns = salaryStoreList[2]?.useStoreDropdowns();
      const salaryStoreCompany = salaryStoreList[3]?.useStoreCompany();

      salaryStoreEmployee.$reset();
      salaryStoreEmployeeSalary.$reset();
      salaryStoreDropdowns.$reset();
      salaryStoreCompany.$reset();
      break;
    case "payroll":
      const payrollStoreList = await Promise.all([
        import("@/store/employeeSalary"),
        import("@/store/dropdowns"),
        import("@/store/employee"),
      ]);

      const payrollStoreEmployeeSalary =
        payrollStoreList[0]?.useStoreEmployeeSalary();
      const payrollStoreDropdowns = payrollStoreList[1]?.useStoreDropdowns();
      const payrollStoreEmployee = payrollStoreList[2]?.useStoreEmployee();

      payrollStoreEmployeeSalary.$reset();
      payrollStoreDropdowns.$reset();
      payrollStoreEmployee.$reset();
      break;
    case "company":
      const companyStoreList = await Promise.all([
        import("@/store/company"),
        import("@/store/dropdowns"),
      ]);

      const companyStoreCompany = companyStoreList[0]?.useStoreCompany();
      const companyStoreDropdowns = companyStoreList[1]?.useStoreDropdowns();

      companyStoreCompany.$reset();
      companyStoreDropdowns.$reset();
      break;
    case "department":
      const departmentStoreList = await Promise.all([
        import("@/store/company"),
        import("@/store/department"),
      ]);

      const departmentStoreCompany = departmentStoreList[0]?.useStoreCompany();
      const departmentStoreDepartment =
        departmentStoreList[1]?.useStoreDepartment();

      departmentStoreCompany.$reset();
      departmentStoreDepartment.$reset();
      break;
    case "flowRole":
      const flowRoleStoreList = await Promise.all([
        import("@/store/dropdowns"),
        import("@/store/flowRole"),
        import("@/store/employee"),
      ]);

      const flowRoleStoreDropdowns = flowRoleStoreList[0]?.useStoreDropdowns();
      const flowRoleStoreFlowRole = flowRoleStoreList[1]?.useStoreFlowRole();
      const flowRoleStoreEmployee = flowRoleStoreList[2]?.useStoreEmployee();

      flowRoleStoreDropdowns.$reset();
      flowRoleStoreFlowRole.$reset();
      flowRoleStoreEmployee.$reset();
      break;
    case "workflow":
      const workflowStoreList = await Promise.all([
        import("@/store/dropdowns"),
        import("@/store/workflowRole"),
        import("@/store/workflow"),
      ]);

      const workflowStoreDropdowns = workflowStoreList[0]?.useStoreDropdowns();
      const workflowStoreWorkflowRole =
        workflowStoreList[1]?.useStoreWorkflowRole();
      const workflowStoreWorkflow = workflowStoreList[2]?.useStoreWorkflow();

      workflowStoreDropdowns.$reset();
      workflowStoreWorkflowRole.$reset();
      workflowStoreWorkflow.$reset();
      break;
    case "checkIn":
      const checkInStoreList = await Promise.all([
        import("@/store/dropdowns"),
        import("@/store/checkIn"),
      ]);

      const checkInStoreDropdowns = checkInStoreList[0]?.useStoreDropdowns();
      const checkInStoreCheckIn = checkInStoreList[1]?.useStoreCheckIn();

      checkInStoreDropdowns.$reset();
      checkInStoreCheckIn.$reset();
      break;
    case "leave":
      const leaveStoreList = await Promise.all([
        import("@/store/dropdowns"),
        import("@/store/companyLeave"),
      ]);

      const leaveStoreDropdowns = leaveStoreList[0]?.useStoreDropdowns();
      const leaveStoreCompanyLeave = leaveStoreList[1]?.useStoreCompanyLeave();

      leaveStoreDropdowns.$reset();
      leaveStoreCompanyLeave.$reset();
      break;
    case "option":
      const optionStoreList = await Promise.all([
        import("@/store/dropdowns"),
        import("@/store/companyOptionDetail"),
      ]);

      const optionStoreDropdowns = optionStoreList[0]?.useStoreDropdowns();
      const optionStoreCompanyOptionDetail =
        optionStoreList[1]?.useStoreCompanyOption();

      optionStoreDropdowns.$reset();
      optionStoreCompanyOptionDetail.$reset();
      break;
    default:
      break;
  }
};
