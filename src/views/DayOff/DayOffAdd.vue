<script setup>
import ShowSvg from "@/components/ShowSvg.vue";
import UserInformation from "@/components/UserInformation.vue";
import { ref, watch, onMounted, onUnmounted } from "vue";
import { computed } from "@vue/reactivity";

// 3rd party plugin
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import dayjs from "dayjs";
import { NTimePicker, NConfigProvider } from "naive-ui";
import {
  focusStatus,
  blur,
  mins,
  themeOverrides,
} from "@/assets/js/naiveTimePicker";
import { format, dateFactory } from "@/assets/js/common.js";
import { useStoreLeave } from "@/store/leave";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreEmployee } from "@/store/employee";
import { useStoreCompanyLeave } from "@/store/companyLeave";
import { useStoreAttendance } from "@/store/attendance";
import { useStoreCompanyCalendar } from "@/store/companyCalendar";
import { getBase64, resetEvent } from "@/assets/js/common.js";
import { useRouter, onBeforeRouteLeave } from "vue-router";
import DepartmentSelect from "@/components/GetDepartmentData.vue";
import LightBox from "@/components/LightBox.vue";

defineProps({ title: String });

// data
let userData = ref(null);
const post_param = ref({
  dayOffStartTime: null,
  dayOffEndTime: null,
  agentDepartment: "",
  leaveRemark: "",
});
const store = useStoreLeave();
const storeDropdowns = useStoreDropdowns();
const storeEmployee = useStoreEmployee();
const storeCompanyLeave = useStoreCompanyLeave();
const storeAttendance = useStoreAttendance();
const storeCompanyCalendar = useStoreCompanyCalendar();
const router = useRouter();
const dropdownLeaveTypeList = ref([]);
const dropdownDepartmentList = ref([]);
const dropdownEmployeeList = ref([]);
const applyLeaveHour = ref({
  text: "0 小時",
  type: "noSetting",
});
const departmentNameSelect = ref([null]);
// const loading = ref(false)
const remindLightBoxSwitch = ref(false);
const leaveAgentList = ref([]);
const calendar = ref([]);
const timeGroup = {
  startTime: null,
  centerTime: null,
  endTime: null,
  workHours: null,
  breaktimeStart: null,
  breaktimeEnd: null,
};

// 上傳的相關東西都在這裡了
const updateData = ref({
  fileName: "",
  fileTypeStop: false,
  fileSizeStop: false,
  fileDis: false,
  fileUrl: "",
  isPdf: computed(() => store.postLeaveParam.fileExtension === "pdf"),
  isImg: computed(
    () =>
      store.postLeaveParam.fileExtension === "jpg" ||
      store.postLeaveParam.fileExtension === "jpeg" ||
      store.postLeaveParam.fileExtension === "png" ||
      store.postLeaveParam.fileExtension === "gif"
  ),
  updateEvent: async (event) => {
    const fileLimit = [
      "jpg",
      "jpeg",
      "png",
      "gif",
      "doc",
      "docx",
      "xls",
      "xlsx",
      "ppt",
      "pptx",
      "ppsx",
      "pdf",
      "txt",
      "pst",
      "scv",
      "xml",
    ];
    const file = event.target?.files[0];
    const fileType = file?.name.split(".")[file?.name.split(".").length - 1];
    const fileSize = file?.size;

    updateData.value.fileSizeStop = fileSize > 1024 * 1024 * 3;
    updateData.value.fileTypeStop = !fileLimit.includes(
      file?.name.split(".")[file?.name.split(".").length - 1]
    );
    updateData.value.fileDis = false;

    if (
      fileLimit.includes(
        file?.name.split(".")[file?.name.split(".").length - 1]
      ) &&
      fileSize < 1024 * 1024 * 3
    ) {
      updateData.value.fileName = file?.name;
      store.postLeaveParam.leaveFilePath = await getBase64(file);
      store.postLeaveParam.fileExtension = fileType;
      updateData.value.pdfUrl = window.URL.createObjectURL(file);
      event.target.value = "";
    }
  },
  removeData: () => {
    store.postLeaveParam.fileExtension = "";
    store.postLeaveParam.leaveFilePath = "";
  },
  showImgEvent: (url) => {
    const iframe = window.open();
    iframe.document.open();
    iframe.document.write(
      `<iframe src="${url}" width="100%" height="100%" style="border:none;"></iframe>`
    );
    iframe.document.close();
  },
});

onBeforeRouteLeave(async (to) => {
  // 該事件在跳轉時執行
  const whitelist = ["DayOffList", "DayOffAdd", "DayOffView", "DayOffCancel"];
  // 設置白名單，訪問以下的名稱就可以保留搜尋條件
  if (whitelist.indexOf(to.name) === -1) {
    // 如果不在白名單，就直接reset
    await resetEvent("dayOff");
  } else {
    store.postLeaveParam = {
      leaveStartDate: "",
      leaveEndDate: "",
      leaveRemark: "",
      agentEmployeeId: null,
      leaveFilePath: null,
      companyLeaveHistoryId: null,
      fileExtension: null,
    };
    storeEmployee.employeeParam = {
      employeeId: null,
      keyword: "",
      companyId: null,
      departmentId: null,
      isPage: true,
      currentPage: 1,
      pageSize: 10,
      orderBy: "",
      isDesc: false,
    };
  }
});

onMounted(async () => {
  document.querySelector("body").classList.add("loading");
  userData.value = JSON.parse(localStorage.getItem("erpUserInfo"));

  storeDropdowns.dropdownDepartmentParam.companyId = userData.value.companyId;
  storeEmployee.employeeParam.departmentId = userData.value.departmentId;
  storeEmployee.employeeParam.companyId = userData.value.companyId;
  storeEmployee.employeeParam.isPage = false;
  storeCompanyLeave.getCompanyLeaveParam.isPage = false;
  storeCompanyLeave.getCompanyLeaveParam.companyId = userData.value.companyId;
  storeCompanyCalendar.getCompanyCalendarParam.companyId =
    userData.value.companyId;

  Promise.all([
    await storeCompanyLeave.actionGetCompanyLeaveAsync(),
    await storeAttendance.actionGetEmployeeLeaveCountAsync(),
  ]);
  dropdownLeaveTypeList.value = storeCompanyLeave.resultCompanyLeave.infos;
  if (
    storeEmployee.departmentList &&
    Object.keys(dropdownDepartmentList.value).length === 0
  ) {
    dropdownDepartmentList.value = JSON.parse(
      JSON.stringify(storeEmployee.departmentList)
    );
    departmentNameSelect.value = JSON.parse(
      JSON.stringify(storeEmployee.departmentSelect)
    );
    await getEmployee(userData.value.departmentId);
  }

  if (userData.value.enterpriseId === 1) {
    const judgeCenterTime = () => {
      let res = timeGroup.startTime + timeGroup.workHours / 2;

      if (res > timeGroup.breaktimeStart && res >= timeGroup.breaktimeEnd) {
        return res + (timeGroup.breaktimeEnd - timeGroup.breaktimeStart);
      } else if (res <= timeGroup.breaktimeStart) {
        return res;
      } else {
        return (
          timeGroup.workHours / 2 -
          (timeGroup.breaktimeStart - timeGroup.startTime) +
          timeGroup.breaktimeEnd
        );
      }
    };

    const formatJudgeTime = (time) => {
      const hour = new Date(time).getHours();
      const min = new Date(time).getMinutes();
      return (isNaN(hour) ? 0 : hour) + (isNaN(min) ? 0 : min === 30 ? 0.5 : 0);
    };

    timeGroup.workHours = userData.value.clocktimeDate?.workHours;

    timeGroup.startTime = formatJudgeTime(
      userData.value.clocktimeDate?.shiftStart
    );

    timeGroup.endTime = formatJudgeTime(userData.value.clocktimeDate?.shiftEnd);

    timeGroup.breaktimeStart = formatJudgeTime(
      userData.value.clocktimeDate?.breaktimeStart
    );

    timeGroup.breaktimeEnd = formatJudgeTime(
      userData.value.clocktimeDate?.breaktimeEnd
    );

    timeGroup.centerTime = judgeCenterTime();
  }

  document.querySelector("body").classList.remove("loading");
});

const getDepartmentTreeData = async (data) => {
  document.querySelector("body").classList.add("loading");
  dropdownDepartmentList.value = data;
  let i = data.length;
  const findDepartment = {
    result: [],
    memory: null,
    reverseData: Array.from(data).reverse(),
  };
  findDepartment.reverseData.forEach((item) => {
    if (Array.isArray(item)) {
      findDepartment.memory = item.find((findItem) => {
        if (findDepartment.memory) {
          return findItem.value === findDepartment.memory.parentId;
        } else {
          return findItem.value === userData.value.departmentId;
        }
      });
      findDepartment.result.push(
        findDepartment.memory ? findDepartment.memory.value : null
      );
    } else {
      if (
        item.value === findDepartment.memory
          ? findDepartment.memory.parentId
          : userData.value.departmentId
      ) {
        findDepartment.result.push(item.value);
      } else {
        findDepartment.result.push(null);
      }
    }
  });

  while (i--) i === 0 ? null : departmentNameSelect.value.push(null);
  departmentNameSelect.value = findDepartment.result.reverse();
  post_param.value.agentDepartment = userData.value.departmentId;
  await getEmployee(userData.value.departmentId);
  // post_param.value.agentDepartment = null;
  if (!storeEmployee.departmentList) {
    storeEmployee.departmentList = JSON.parse(
      JSON.stringify(dropdownDepartmentList.value)
    );
    storeEmployee.departmentSelect = JSON.parse(
      JSON.stringify(departmentNameSelect.value)
    );
  }
  document.querySelector("body").classList.remove("loading");
};

const departmentEvent = async (selectId) => {
  document.querySelector("body").classList.add("loading");
  let nullSwitch;
  for (let i in departmentNameSelect.value) {
    if (nullSwitch) departmentNameSelect.value[i] = null;
    if (parseInt(departmentNameSelect.value[i]) === selectId) nullSwitch = true;
    if (departmentNameSelect.value[i] === null) {
      if (parseInt(i) === 0) await getEmployee(null);
      nullSwitch = true;
    } else {
      post_param.value.agentDepartment = parseInt(
        departmentNameSelect.value[i]
      );
      await getEmployee(parseInt(departmentNameSelect.value[i]));
    }
  }
  document.querySelector("body").classList.remove("loading");
};

const getEmployee = async (e) => {
  // 撈員工資料，用來做代理人的下拉選單
  document.querySelector("body").classList.add("loading");
  // loading.value = true
  store.postLeaveParam.agentEmployeeId = null;
  dropdownEmployeeList.value = [];
  storeEmployee.employeeParam.departmentId = e === "all" ? null : e;
  await storeEmployee.actionGetEmployeeAsync();
  dropdownEmployeeList.value = storeEmployee.resultEmployee.infos;
  // loading.value = false
  document.querySelector("body").classList.remove("loading");
};

const searchEvent = async () => {
  // 這邊是以申請假別&開始時間&結束時間都被選擇後，call API 計算合計時數

  if (isMenstrual.value?.leaveType === "06") {
    store.postLeaveParam.leaveEndDate = store.postLeaveParam.leaveStartDate;
  }

  if (isMenstrual.value?.leaveType === "16") {
    store.postLeaveParam.agentEmployeeId = userData.value.employeeId;
  }

  // 處理API的參數
  store.getApplyLeaveHourParam.companyLeaveHistoryId =
    store.postLeaveParam.companyLeaveHistoryId;

  store.getApplyLeaveHourParam.leaveStartDate =
    post_param.value.dayOffStartTime && store.postLeaveParam.leaveStartDate
      ? `${new Date(store.postLeaveParam.leaveStartDate).getFullYear()}-${
          new Date(store.postLeaveParam.leaveStartDate).getMonth() + 1
        }-${new Date(
          store.postLeaveParam.leaveStartDate
        ).getDate()} ${post_param.value.dayOffStartTime
          .split(":")[0]
          .trim()}:${post_param.value.dayOffStartTime.split(":")[1].trim()}`
      : "";

  store.getApplyLeaveHourParam.leaveEndDate =
    post_param.value.dayOffEndTime && store.postLeaveParam.leaveEndDate
      ? `${new Date(store.postLeaveParam.leaveEndDate).getFullYear()}-${
          new Date(store.postLeaveParam.leaveEndDate).getMonth() + 1
        }-${new Date(
          store.postLeaveParam.leaveEndDate
        ).getDate()} ${post_param.value.dayOffEndTime
          .split(":")[0]
          .trim()}:${post_param.value.dayOffEndTime.split(":")[1].trim()}`
      : "";
  // 搜尋可申請的代理人名單
  if (
    store.getApplyLeaveHourParam.leaveStartDate &&
    store.getApplyLeaveHourParam.leaveEndDate
  ) {
    if (
      store.getLeaveAgentParam.startTime !==
        store.getApplyLeaveHourParam.leaveStartDate ||
      store.getLeaveAgentParam.endTime !==
        store.getApplyLeaveHourParam.leaveEndDate
    ) {
      store.getLeaveAgentParam.startTime =
        store.getApplyLeaveHourParam.leaveStartDate;
      store.getLeaveAgentParam.endTime =
        store.getApplyLeaveHourParam.leaveEndDate;
      document.querySelector("body").classList.add("loading");
      const LS_clip = store.getApplyLeaveHourParam.leaveStartDate
        .split(" ")[0]
        .replace(/-/g, "/");
      const LE_clip = store.getApplyLeaveHourParam.leaveEndDate
        .split(" ")[0]
        .replace(/-/g, "/");
      const newLS = new Date(LS_clip); // 開始時間
      const newLE = new Date(LE_clip); // 結束時間
      const searchDate = [];
      calendar.value = [];
      if (newLS.toLocaleDateString() !== newLE.toLocaleDateString()) {
        // 日期換算成毫秒
        let count = newLS.getTime();

        const itemCreate = () => {
          // push年月，重複就不需要push
          const item = `${new Date(count).getFullYear()}/${
            new Date(count).getMonth() + 1
          }`;
          if (!searchDate.includes(item)) {
            searchDate.push(item);
          }
        };

        // 迴圈，每圈各加1天(86400000毫秒)，直到開始時間 === 結束時間
        while (
          new Date(count).toLocaleDateString() !== newLE.toLocaleDateString()
        ) {
          itemCreate();
          count += 86400000;
        }

        // 迴圈的條件關係，結束時間那一次跑不到，這邊要補跑一次
        itemCreate();
        await store.actionGetLeaveAgentAsync();

        storeCompanyCalendar.getCompanyCalendarParam.searchDate = "";
        for (let i in searchDate) {
          storeCompanyCalendar.getCompanyCalendarParam.searchYear =
            searchDate[i].split("/")[0];
          storeCompanyCalendar.getCompanyCalendarParam.searchMonth =
            searchDate[i].split("/")[1];
          await storeCompanyCalendar.actionGetCompanyCalendarAsync();
          calendar.value.push(
            ...storeCompanyCalendar.getResultCompanyCalendar.infos.filter(
              (item) =>
                new Date(item.calendarDate).getTime() >=
                  new Date(newLS.toLocaleDateString()) &&
                new Date(item.calendarDate).getTime() <=
                  new Date(newLE.toLocaleDateString()) &&
                item.dayTitle === "颱風假"
            )
          );
        }

        // isDisasterLeave.value = calendar.find((item)=> item)
      } else {
        storeCompanyCalendar.getCompanyCalendarParam.searchYear =
          newLS.getFullYear();
        storeCompanyCalendar.getCompanyCalendarParam.searchMonth =
          newLS.getMonth() + 1;
        storeCompanyCalendar.getCompanyCalendarParam.searchDate =
          newLS.toLocaleDateString();

        await Promise.all([
          store.actionGetLeaveAgentAsync(),
          storeCompanyCalendar.actionGetCompanyCalendarAsync(),
        ]);
        calendar.value.push(
          ...storeCompanyCalendar.getResultCompanyCalendar.infos.filter(
            (item) =>
              new Date(item.calendarDate).getTime() >=
                new Date(newLS.toLocaleDateString()) &&
              new Date(item.calendarDate).getTime() <=
                new Date(newLE.toLocaleDateString()) &&
              item.dayTitle === "颱風假"
          )
        );
      }
      leaveAgentList.value = store.resultLeaveAgent.infos;
      if (calendar.value.length) {
        store.postLeaveParam.agentEmployeeId = userData.value.employeeId;
      }
      document.querySelector("body").classList.remove("loading");
    }
  }
  // 當三個參數都有填入後，call API 並將結果輸出至畫面
  if (
    store.getApplyLeaveHourParam.companyLeaveHistoryId &&
    store.getApplyLeaveHourParam.leaveStartDate &&
    store.getApplyLeaveHourParam.leaveEndDate
  ) {
    document.querySelector("body").classList.add("loading");
    await store.actionGetApplyLeaveHourAsync();
    document.querySelector("body").classList.remove("loading");
    applyLeaveHour.value.text = store.resultApplyLeaveHour.errorMessage
      ? store.resultApplyLeaveHour.errorMessage
      : `${store.resultApplyLeaveHour.info} 小時`;
    applyLeaveHour.value.type = store.resultApplyLeaveHour.status
      ? "success"
      : "error";
  } else {
    applyLeaveHour.value.text = "0 小時";
    applyLeaveHour.value.type = "noSetting";
  }
};

watch(post_param.value, (before, after) => {
  searchEvent();
});

// Naive timepicker

const startDate = computed(() =>
  dayjs(store.postLeaveParam.leaveStartDate).format("YYYY/MM/DD")
);
const endDate = computed(() =>
  dayjs(store.postLeaveParam.leaveEndDate).format("YYYY/MM/DD")
);
const startHour = computed(
  () => post_param.value.dayOffStartTime?.split(":")[0]
);
const startMin = computed(
  () => post_param.value.dayOffStartTime?.split(":")[1]
);
const endHour = computed(() => post_param.value.dayOffEndTime?.split(":")[0]);
const endMin = computed(() => post_param.value.dayOffEndTime?.split(":")[1]);
const isMenstrual = computed(() =>
  dropdownLeaveTypeList.value.find(
    (item) =>
      item.companyLeaveHistoryId === store.postLeaveParam.companyLeaveHistoryId
  )
);

const startHourDisabled = (hour) => {
  if (
    userData.value.enterpriseId === 1 &&
    isMenstrual.value?.leaveType === "01"
  ) {
    if (startDate.value === endDate.value && endHour.value) {
      return endHour.value === String(timeGroup.centerTime)
        ? hour !== Math.floor(timeGroup.startTime)
        : hour !== Math.floor(timeGroup.startTime) &&
            hour !== Math.floor(timeGroup.centerTime);
    } else {
      return (
        hour !== Math.floor(timeGroup.startTime) &&
        hour !== Math.floor(timeGroup.centerTime)
      );
    }
  } else if (
    startDate.value === endDate.value &&
    post_param.value.dayOffEndTime
  ) {
    return hour > endHour.value;
  }
};

const startMinDisabled = (min, selectedHour) => {
  if (
    userData.value.enterpriseId === 1 &&
    isMenstrual.value?.leaveType === "01"
  ) {
    const formatStartHour = parseInt(startHour.value);

    if (isNaN(formatStartHour)) {
      return timeGroup.startTime % 1 !== 0 ? min !== 30 : min !== 0;
    } else {
      return timeGroup[
        formatStartHour === Math.floor(timeGroup.centerTime)
          ? "centerTime"
          : "startTime"
      ] %
        1 !==
        0
        ? min !== 30
        : min !== 0;
    }
  } else if (
    startDate.value === endDate.value &&
    post_param.value.dayOffEndTime &&
    selectedHour === Number(endHour.value)
  ) {
    return min >= endMin.value;
  }
};

const endHourDisabled = (hour) => {
  if (
    userData.value.enterpriseId === 1 &&
    isMenstrual.value?.leaveType === "01"
  ) {
    if (startDate.value === endDate.value && startHour.value) {
      return startHour.value === String(timeGroup.centerTime)
        ? hour !== Math.floor(timeGroup.endTime)
        : hour !== Math.floor(timeGroup.centerTime) &&
            hour !== Math.floor(timeGroup.endTime);
    } else {
      return (
        hour !== Math.floor(timeGroup.centerTime) &&
        hour !== Math.floor(timeGroup.endTime)
      );
    }
  } else if (
    startDate.value === endDate.value &&
    post_param.value.dayOffStartTime
  ) {
    return hour < startHour.value;
  }
};

const endMinDisabled = (min, selectedHour) => {
  if (
    userData.value.enterpriseId === 1 &&
    isMenstrual.value?.leaveType === "01"
  ) {
    const formatEndHour = parseInt(endHour.value);

    if (isNaN(formatEndHour)) {
      return timeGroup.endTime % 1 !== 0 ? min !== 30 : min !== 0;
    } else {
      return timeGroup[
        formatEndHour === Math.floor(timeGroup.centerTime)
          ? "centerTime"
          : "endTime"
      ] %
        1 !==
        0
        ? min !== 30
        : min !== 0;
    }
  } else if (
    startDate.value === endDate.value &&
    post_param.value.dayOffStartTime &&
    selectedHour === Number(startHour.value)
  ) {
    return min <= startMin.value;
  }
};

const clearTime = (date, time) => {
  if (isMenstrual.value?.leaveType === "06") {
    store.postLeaveParam.leaveEndDate = store.postLeaveParam.leaveStartDate;
  }
  if (
    store.postLeaveParam.leaveStartDate &&
    store.postLeaveParam.leaveEndDate
  ) {
    if (
      new Date(store.postLeaveParam.leaveStartDate) >
      new Date(store.postLeaveParam.leaveEndDate)
    ) {
      store.postLeaveParam.leaveEndDate = null;
      post_param.value.dayOffEndTime = null;
    }
  }
  searchEvent();
  if (!date) {
    post_param.value[time] = null;
  }
};

// vee-validate
const schema = computed(() => {
  return Yup.object().shape({
    companyLeaveHistoryId: Yup.string().nullable().required("此為必填欄位"),
    leaveStartDate: Yup.string().nullable().required("此為必填欄位"),
    dayOffStartTime: Yup.mixed().test(
      "time_test",
      "此為必填欄位",
      (value) => !!post_param.value.dayOffStartTime
    ),
    leaveEndDate: Yup.mixed().test(
      "",
      "此為必填欄位",
      (value) => store.postLeaveParam.leaveEndDate
    ),
    dayOffEndTime: Yup.string().nullable().required("此為必填欄位"),
    dayOffEndTime: Yup.mixed().test(
      "time_test",
      "此為必填欄位",
      (value) => !!post_param.value.dayOffEndTime
    ),
    agentEmployeeId: Yup.string().nullable().required("此為必填欄位"),
  });
});

const formSubmit = () => {
  if (
    applyLeaveHour.value.type === "success" ||
    store.postLeaveParam.companyLeaveHistoryId === 72
  ) {
    if (!store.resultApplyLeaveHour.info > 0) {
      store.resultErrorMessage = "請確認申請時間，合計時數不能小於1";
      remindLightBoxSwitch.value = true;
      return;
    }
    if (
      isMenstrual.value?.leaveType === "05" &&
      !store.postLeaveParam.leaveFilePath
    ) {
      store.resultErrorMessage = "申請病假時，附檔為必填";
      remindLightBoxSwitch.value = true;
      return;
    }

    store.postLeaveParam.leaveStartDate =
      store.getApplyLeaveHourParam.leaveStartDate;
    store.postLeaveParam.leaveEndDate =
      store.getApplyLeaveHourParam.leaveEndDate;

    if (leaveLightBoxArea.value.judgeHoursRemaining()) {
      leaveLightBoxArea.value.hoursRemainingLightBoxSwitch = true;
    } else {
      sendEvent();
    }
  }
};

const sendEvent = async () => {
  document.querySelector("body").classList.add("loading");
  await store.actionPostLeaveAsync();
  document.querySelector("body").classList.remove("loading");
  if (store.resultErrorMessage !== "") {
    store.postLeaveParam.leaveStartDate = new Date(
      store.postLeaveParam.leaveStartDate
    );
    store.postLeaveParam.leaveEndDate = new Date(
      store.postLeaveParam.leaveEndDate
    );
    remindLightBoxSwitch.value = true;
  } else {
    router.go(-1);
  }
};

const onInvalidSubmit = ({ values, errors, results }) => {};

const leaveLightBoxArea = ref({
  // 檢視假別資訊 & 送出後提醒假別時數
  leaveLightBoxSwitch: false,
  hoursRemainingLightBoxSwitch: false,
  judgeHoursRemaining: () => {
    const res = storeAttendance.resultEmployeeLeaveCount.infos.filter(
      (item) =>
        item.leaveType === "01" &&
        new Date(item.leaveStartDate) <=
          new Date(store.postLeaveParam.leaveStartDate) &&
        new Date(item.leaveEndDate) >=
          new Date(store.postLeaveParam.leaveEndDate)
    );
    const judgeCanHour = () =>
      res.length > 0 ? res[0].leaveCanHour > 0 : false;
    return Boolean(isMenstrual.value?.leaveType === "07" && judgeCanHour());
  },
  changeLeaveEvent: () => {
    leaveLightBoxArea.value.hoursRemainingLightBoxSwitch = false;
    const res = dropdownLeaveTypeList.value.filter(
      (item) => item.leaveType === "01"
    );
    store.postLeaveParam.companyLeaveHistoryId = res[0].companyLeaveHistoryId;
    searchEvent();
  },
});
</script>

<template>
  <div class="content_box">
    <UserInformation />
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
    <LightBox
      :lightBoxSwitch="leaveLightBoxArea.leaveLightBoxSwitch"
      @closeLightBox="leaveLightBoxArea.leaveLightBoxSwitch = false"
      :showCloseBtn="true"
    >
      <p class="light_box_title">假別資訊</p>
      <div class="table_box inJump nomargin">
        <table>
          <thead>
            <tr>
              <th>
                <span>假別</span>
              </th>
              <th class="tc">
                <span>剩餘時數</span>
              </th>
              <th class="tc">
                <span>有效區間</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(item, id) in storeAttendance.resultEmployeeLeaveCount
                .infos"
              :key="id"
            >
              <td data-name="假別" class="keep">{{ item.leaveTypeName }}</td>
              <td data-name="剩餘時數" class="tc">{{ item.leaveCanHour }}</td>
              <td data-name="有效區間">
                <div class="time_range tc">
                  <p class="c_main">
                    {{
                      item.leaveStartDate
                        ? dateFactory.dateFormatWithZero(
                            new Date(item.leaveStartDate)
                          )
                        : ""
                    }}
                  </p>
                  <p>
                    {{
                      item.leaveEndDate
                        ? dateFactory.dateFormatWithZero(
                            new Date(item.leaveEndDate)
                          )
                        : ""
                    }}
                  </p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </LightBox>
    <LightBox
      :lightBoxSwitch="leaveLightBoxArea.hoursRemainingLightBoxSwitch"
      :small="true"
    >
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/alarm.svg" />
        <p>您還有特休時數，是否改申請特休？</p>
      </div>
      <div class="btn_box jcc two">
        <a
          href="javascript:;"
          class="btn yellow l_size long_size"
          @click="leaveLightBoxArea.changeLeaveEvent"
        >
          是
        </a>
        <a
          href="javascript:;"
          class="btn gray l_size long_size"
          @click="
            leaveLightBoxArea.hoursRemainingLightBoxSwitch = false;
            sendEvent();
          "
        >
          否
        </a>
      </div>
    </LightBox>
    <DepartmentSelect
      :companyId="storeDropdowns.dropdownDepartmentParam.companyId"
      @departmentTree="getDepartmentTreeData"
    />
    <p class="out_title">{{ title }}</p>

    <Form
      class="content_main"
      id="dayOff_form"
      name="dayOff_form"
      @submit="formSubmit"
      @invalid-submit="onInvalidSubmit"
      :validation-schema="schema"
      v-slot="{ errors }"
    >
      <div class="label_form">
        <!-- 申請假別 -->
        <div class="row_type">
          <div class="row_title d_rwd_none">*申請假別</div>
          <div class="row_content c2 break gap_small">
            <div
              class="select_box"
              :class="{ type_red: errors.companyLeaveHistoryId }"
            >
              <label class="select_main">
                <Field
                  as="select"
                  name="companyLeaveHistoryId"
                  required
                  v-model="store.postLeaveParam.companyLeaveHistoryId"
                  @change="searchEvent"
                >
                  <option value="" selected disabled>請選擇</option>
                  <template
                    v-for="(item, id) in dropdownLeaveTypeList"
                    :key="id"
                  >
                    <option
                      :value="item.companyLeaveHistoryId"
                      :class="{
                        d_real_none:
                          userData.gender === 'M' && item.leaveType === '06',
                      }"
                    >
                      {{ item.leaveName }}
                    </option>
                  </template>
                </Field>

                <b class="title">申請假別</b>
                <ShowSvg name="arrow_b" />
              </label>
              <a
                href="javascript:;"
                class="c_main linkuse has_icon likeRemind"
                @click="leaveLightBoxArea.leaveLightBoxSwitch = true"
              >
                <ShowSvg name="detail" />
                檢視假別資訊
              </a>
              <span v-show="errors.companyLeaveHistoryId" class="remind_text">{{
                errors.companyLeaveHistoryId
              }}</span>
            </div>
            <!-- <div
              v-if="store.postLeaveParam.companyLeaveHistoryId === 1"
              class="reminder small warm"
            >
              <ShowSvg name="warn" />
              生理假請假日數已逾 3 日 (24 hr 0 min)，則本次併入病假計算。 <br />
              生理假剩餘 : 72 hr 0 min
            </div>

            <div
              v-if="store.postLeaveParam.companyLeaveHistoryId === 2"
              class="reminder small warm"
            >
              <ShowSvg name="warn" />
              職員需先將特休假、補休假修畢則再請事假。 <br />
              特休假剩餘:8.00小時、補休假剩餘: 8.00小時
            </div> -->
          </div>
        </div>

        <!-- 親屬稱謂 -->
        <!-- <div v-show="post_param.dayOffType=== 3" class="row_type">
          <div class="row_title">*親等稱謂</div>
          <div class="row_content">
            <div
              class="select_box full"
              :class="{ type_red: errors.peopleGone }"
            >
              <label class="select_main">
                <Field
                  as="select"
                  name="peopleGone"
                  required
                  v-model="post_param.peopleGone"
                >
                  <option value="1">父母、養父母、繼父母、配偶喪亡</option>
                  <option value="2">
                    祖父母、子女、配偶之父母、配偶之養父母或繼父母喪亡
                  </option>
                  <option value="3">
                    曾祖父母、兄弟姊妹、配偶之祖父母喪亡
                  </option>
                </Field>

                <b class="title">親等稱謂</b>
                <ShowSvg name="arrow_b" />
              </label>

              <span v-show="errors.peopleGone" class="remind_text">
                {{ errors.peopleGone }}
              </span>
            </div>
          </div>
        </div> -->

        <!-- 登記結婚 -->
        <!-- <div v-show="store.postLeaveParam.companyLeaveHistoryId=== 4" class="row_type">
          <p class="row_title">*登記結婚</p>
          <div class="row_content c3">
            <div class="text_box date" :class="{ type_red: errors.weddingDay }">
              <label class="text_main has_date">
                <Field type="date" v-slot="{ field }" name="weddingDay">
                  <Datepicker
                    class="date_picker_fit"
                    :class="{ haveVal: post_param.weddingDay }"
                    locale="zh-TW"
                    v-model="post_param.weddingDay"
                    v-bind="field"
                    autoApply
                    hideOffsetDates
                    :enableTimePicker="false"
                    :format="format"
                  >
                    <template #input-icon>
                      <ShowSvg name="date2" />
                    </template>
                  </Datepicker>
                </Field>

                <b class="title" :class="{ focus: post_param.weddingDay }"
                  >登記結婚</b
                >
              </label>
              <span v-show="errors.weddingDay" class="remind_text">{{
                errors.weddingDay
              }}</span>
            </div>
          </div>
        </div> -->

        <!-- 預產日期 -->
        <!-- <div v-show="store.postLeaveParam.companyLeaveHistoryId=== 5" class="row_type">
          <p class="row_title">*預產日期</p>
          <div class="row_content c3">
            <div class="text_box date" :class="{ type_red: errors.bornDay }">
              <label class="text_main has_date">
                <Field type="date" v-slot="{ field }" name="bornDay">
                  <Datepicker
                    class="date_picker_fit"
                    :class="{ haveVal: post_param.bornDay }"
                    v-model="post_param.bornDay"
                    v-bind="field"
                    locale="zh-TW"
                    autoApply
                    :enableTimePicker="false"
                    hideOffsetDates
                    :format="format"
                  >
                    <template #input-icon>
                      <ShowSvg name="date2" />
                    </template>
                  </Datepicker>
                </Field>

                <b class="title" :class="{ focus: post_param.bornDay }"
                  >預產日期</b
                >
              </label>
              <span v-show="errors.bornDay" class="remind_text">{{
                errors.bornDay
              }}</span>
            </div>
          </div>
        </div> -->

        <!-- 開始日期 -->
        <div class="row_type">
          <div class="row_title d_rwd_none">*開始時間</div>
          <div class="row_content c3">
            <div
              class="text_box date"
              :class="{ type_red: errors.leaveStartDate }"
            >
              <label class="text_main has_date">
                <Field type="date" v-slot="{ field }" name="leaveStartDate">
                  <Datepicker
                    class="date_picker_fit"
                    :class="{ haveVal: store.postLeaveParam.leaveStartDate }"
                    week-start="0"
                    locale="zh-TW"
                    v-model="store.postLeaveParam.leaveStartDate"
                    v-bind="field"
                    autoApply
                    showNowButton
                    nowButtonLabel="TODAY"
                    hideOffsetDates
                    :enableTimePicker="false"
                    :format="format"
                    @update:model-value="
                      clearTime(
                        store.postLeaveParam.leaveStartDate,
                        'dayOffStartTime'
                      )
                    "
                  >
                    <template #input-icon>
                      <ShowSvg name="date2" />
                    </template>
                  </Datepicker>
                </Field>

                <b
                  class="title"
                  :class="{ focus: store.postLeaveParam.leaveStartDate }"
                  >開始日期</b
                >
              </label>
              <span v-show="errors.leaveStartDate" class="remind_text">{{
                errors.leaveStartDate
              }}</span>
            </div>

            <div
              class="text_box"
              :class="{
                type_red: errors.dayOffStartTime,
                disabled: !store.postLeaveParam.leaveStartDate,
              }"
            >
              <label class="text_main has_date">
                <NConfigProvider :theme-overrides="themeOverrides">
                  <Field type="time" name="dayOffStartTime" v-slot="{ field }">
                    <NTimePicker
                      v-bind="field"
                      v-model:formatted-value="post_param.dayOffStartTime"
                      value-format="HH : mm"
                      format="HH : mm"
                      placeholder=""
                      :minutes="mins"
                      @blur="blur"
                      @focus="focusStatus"
                      :actions="null"
                      :is-hour-disabled="startHourDisabled"
                      :is-minute-disabled="startMinDisabled"
                      :input-readonly="true"
                    >
                      <template #icon>
                        <ShowSvg name="clock-wide"></ShowSvg>
                      </template>
                    </NTimePicker>
                  </Field>
                </NConfigProvider>

                <b class="title" :class="{ focus: post_param.dayOffStartTime }"
                  >開始時間</b
                >

                <span v-show="errors.dayOffStartTime" class="remind_text">{{
                  errors.dayOffStartTime
                }}</span>
              </label>
            </div>
          </div>
        </div>

        <!-- 結束日期 -->
        <div class="row_type">
          <div class="row_title d_rwd_none">*結束時間</div>
          <div class="row_content c3">
            <div
              class="text_box date"
              :class="{ type_red: errors.leaveEndDate }"
            >
              <label class="text_main has_date">
                <Field type="date" v-slot="{ field }" name="leaveEndDate">
                  <Datepicker
                    class="date_picker_fit"
                    :class="{ haveVal: store.postLeaveParam.leaveEndDate }"
                    v-model="store.postLeaveParam.leaveEndDate"
                    v-bind="field"
                    week-start="0"
                    locale="zh-TW"
                    autoApply
                    showNowButton
                    nowButtonLabel="TODAY"
                    hideOffsetDates
                    :format="format"
                    :minDate="store.postLeaveParam.leaveStartDate"
                    :enableTimePicker="false"
                    :disabled="isMenstrual?.leaveType === '06'"
                    @update:model-value="
                      clearTime(
                        store.postLeaveParam.leaveEndDate,
                        'dayOffEndTime'
                      )
                    "
                  >
                    <template #input-icon>
                      <ShowSvg name="date2" />
                    </template>
                  </Datepicker>
                </Field>

                <b
                  class="title"
                  :class="{ focus: store.postLeaveParam.leaveEndDate }"
                  >結束日期</b
                >
              </label>
              <span v-show="errors.leaveEndDate" class="remind_text">{{
                errors.leaveEndDate
              }}</span>
            </div>

            <div
              class="text_box"
              :class="{
                type_red: errors.dayOffEndTime,
                disabled: !store.postLeaveParam.leaveEndDate,
              }"
            >
              <label class="text_main has_date">
                <NConfigProvider :theme-overrides="themeOverrides">
                  <Field type="time" name="dayOffEndTime" v-slot="{ field }">
                    <NTimePicker
                      v-bind="field"
                      v-model:formatted-value="post_param.dayOffEndTime"
                      value-format="HH : mm"
                      format="HH : mm"
                      placeholder=""
                      :minutes="mins"
                      @blur="blur"
                      @focus="focusStatus"
                      :actions="null"
                      :is-hour-disabled="endHourDisabled"
                      :is-minute-disabled="endMinDisabled"
                      :input-readonly="true"
                    >
                      <template #icon>
                        <ShowSvg name="clock-wide"></ShowSvg>
                      </template>
                    </NTimePicker>
                  </Field>
                </NConfigProvider>

                <b class="title" :class="{ focus: post_param.dayOffEndTime }"
                  >結束時間</b
                >

                <span v-show="errors.dayOffEndTime" class="remind_text">{{
                  errors.dayOffEndTime
                }}</span>
              </label>
            </div>
          </div>
        </div>

        <!-- 合計時數 -->
        <div
          class="row_type"
          v-if="store.postLeaveParam.companyLeaveHistoryId !== 72"
        >
          <div class="row_title">合計時數</div>
          <div class="inline_title_box">
            <p
              class="inline_title"
              :class="{ c_red: applyLeaveHour.type === 'error' }"
            >
              {{ applyLeaveHour.text }}
            </p>
          </div>
        </div>

        <!-- 代理人 -->
        <div
          class="row_type"
          v-show="
            (dropdownLeaveTypeList?.length
              ? isMenstrual?.leaveType !== '16'
              : true) &&
            leaveAgentList.length &&
            !calendar.length
          "
        >
          <p class="row_title d_rwd_none">*代理人</p>

          <div class="row_content c3">
            <div class="box">
              <template
                v-for="(select, id) in dropdownDepartmentList"
                :key="id"
              >
                <div
                  class="select_box"
                  v-if="
                    id === 0 ||
                    (departmentNameSelect[id - 1] && departmentNameSelect[0])
                  "
                >
                  <label class="select_main">
                    <select
                      required
                      v-model="departmentNameSelect[id]"
                      @change="departmentEvent(departmentNameSelect[id])"
                    >
                      <!-- <option value="" disabled>部門</option> -->
                      <option :value="null" v-if="id === 0">全部</option>
                      <option :value="null" v-else>無</option>
                      <template
                        v-if="typeof select.length === 'number'"
                        v-for="(dropdownDepartment, optionId) in select"
                        :key="id"
                      >
                        <option
                          :value="dropdownDepartment.value"
                          v-if="
                            dropdownDepartment.parentId ===
                            departmentNameSelect[id - 1]
                          "
                        >
                          {{ dropdownDepartment.text }}
                        </option>
                      </template>
                      <template v-else>
                        <option :value="select.value">
                          {{ select.text }}
                        </option>
                      </template>
                    </select>
                    <b class="title">
                      部門
                      <template v-if="dropdownDepartmentList?.length > 1">
                        {{ id + 1 }}
                      </template>
                    </b>
                    <ShowSvg name="arrow_b" />
                  </label>
                </div>
              </template>
            </div>

            <div
              class="select_box"
              :class="{
                type_red: errors.agentEmployeeId,
                // disabled: loading
              }"
            >
              <label class="select_main">
                <Field
                  as="select"
                  name="agentEmployeeId"
                  required
                  v-model="store.postLeaveParam.agentEmployeeId"
                >
                  <option value="" selected disabled>請選擇</option>
                  <template
                    v-for="(item, id) in dropdownEmployeeList"
                    :key="id"
                  >
                    <option
                      :value="item.employeeId"
                      v-if="
                        (item.employeeId !== userData.employeeId &&
                          item.status &&
                          leaveAgentList.find(
                            (findItem) => findItem.value === item.employeeId
                          )) ||
                        isMenstrual?.leaveType === '16'
                      "
                    >
                      {{ item.employeeName }}
                    </option>
                  </template>
                </Field>
                <b class="title">代理人</b>
                <ShowSvg name="arrow_b"></ShowSvg>
              </label>
              <!-- <span v-show="errors.agentEmployeeId" class="remind_text">{{
                errors.agentEmployeeId
              }}</span> -->
            </div>
          </div>
        </div>

        <!-- 申請說明 -->
        <div class="row_type">
          <div class="row_title d_rwd_none">申請說明</div>

          <div class="row_content">
            <div class="textarea_box full">
              <label>
                <textarea
                  as="textarea"
                  cols="30"
                  rows="10"
                  v-model="store.postLeaveParam.leaveRemark"
                  maxlength="200"
                ></textarea>
                <b class="title">申請說明 </b>
                <span class="textCount">
                  {{ store.postLeaveParam.leaveRemark.length }} / 200
                </span>
              </label>
            </div>
          </div>
        </div>

        <!-- 附檔 -->
        <div class="row_type">
          <p class="row_title d_rwd_none">附檔</p>

          <div class="row_content break">
            <div class="box full">
              <div class="file_area">
                <!-- <div class="file_out">
                  <div class="file_box ha">
                    <ShowSvg name="add_file"></ShowSvg>
                    <div
                      class="file_main"
                      :class="{ has_file: updateData.text != '請選擇檔案' }"
                    >
                      <p class="name">附檔</p>
                      <div>
                        <label>
                          <input
                            type="file"
                            name="fileInput"
                            accept=".jpg,.jpeg,.png,.gif,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.ppsx,.pdf,.txt,.pst,.scv,.xml"
                            @change="updateData.updateEvent"
                            @click="updateData.removeData"
                          />
                          <a href="javascript:;" class="file_message">{{
                            updateData.text
                          }}</a>
                        </label>
                        <a
                          href="javascript:;"
                          class="close"
                          @click="updateData.removeData"
                        >
                          <ShowSvg name="close"></ShowSvg>
                        </a>
                      </div>
                    </div>
                  </div>
                </div> -->
                <div class="file_out">
                  <div
                    class="file_box"
                    :class="{
                      warnStyle:
                        updateData.fileTypeStop ||
                        updateData.fileSizeStop ||
                        updateData.fileDis,
                    }"
                  >
                    <div class="file_main">
                      <p class="name">
                        附檔
                        <b
                          @click="updateData.removeData"
                          v-if="store.postLeaveParam.leaveFilePath"
                          ><ShowSvg name="close"></ShowSvg>
                        </b>
                      </p>
                      <div>
                        <label>
                          <input
                            name="file"
                            type="file"
                            accept=".jpg,.jpeg,.png,.gif,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.ppsx,.pdf,.txt,.pst,.scv,.xml"
                            @change="updateData.updateEvent"
                          />
                          <template v-if="!store.postLeaveParam.leaveFilePath"
                            >請選擇檔案</template
                          >
                          <a
                            @click="
                              updateData.showImgEvent(
                                store.postLeaveParam.leaveFilePath
                              )
                            "
                            href="javascript:;"
                            target="_blank"
                            class="useImg"
                            v-if="
                              store.postLeaveParam.leaveFilePath &&
                              updateData.isImg
                            "
                          >
                            <img :src="store.postLeaveParam.leaveFilePath" />
                          </a>
                          <template v-if="updateData.isPdf">
                            <a
                              :href="updateData.pdfUrl"
                              target="_blank"
                              class="usePdf"
                              v-if="
                                store.postLeaveParam.leaveFilePath &&
                                !updateData.isImg
                              "
                            >
                              <img src="@/assets/img/icon/ic_pdf.svg" />
                              {{ updateData.fileName }}
                            </a>
                          </template>
                          <template v-else>
                            <a
                              :href="updateData.pdfUrl"
                              target="_blank"
                              class="usePdf"
                              download
                              v-if="
                                store.postLeaveParam.leaveFilePath &&
                                !updateData.isImg
                              "
                            >
                              <img src="@/assets/img/icon/ic_pdf.svg" />
                              {{ updateData.fileName }}
                            </a>
                          </template>
                        </label>
                      </div>
                    </div>
                  </div>
                  <p class="warnText">
                    <template v-if="updateData.fileTypeStop"
                      >檔案格式只接受.jpg .jpeg .png .gif doc docx .xls .xlsx
                      .ppt .pptx .ppsx .pdf .txt .pst .scv .xml</template
                    >
                    <template v-if="updateData.fileSizeStop"
                      >檔案需小於 3MB</template
                    >
                    <template v-if="updateData.fileDis">請上傳檔案</template>
                  </p>
                  <p class="remindText">
                    檔案大小限制 3MB。<br />僅可上傳jpg, jpeg, png, gif,doc,
                    docx, xls, xlsx, ppt, pptx, ppsx, pdf, txt, pst, scv, xml。
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Form>

    <div class="btn_box jcc">
      <button
        type="submit"
        form="dayOff_form"
        class="btn yellow img_w16 l_size"
        @click=""
      >
        <ShowSvg name="send" />送出申請
      </button>
      <router-link
        :to="{
          name: 'DayOffList',
        }"
        class="btn gray l_size"
      >
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link>
    </div>
  </div>
</template>
