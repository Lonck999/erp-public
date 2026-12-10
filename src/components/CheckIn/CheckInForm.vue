<script setup>
import ShowSvg from "@/components/ShowSvg.vue";
import UserInformation from "@/components/UserInformation.vue";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreCheckIn } from "@/store/checkIn";
import { storeToRefs } from "pinia";
import { onMounted, ref, watch, onUnmounted } from "vue";
import { computed } from "@vue/reactivity";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import { routeInfo, resetEvent } from "@/assets/js/common";
// 3rd party plugin
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import dayjs from "dayjs";
import { NConfigProvider, NTimePicker } from "naive-ui";
import {
  focusStatus,
  blur,
  hrs,
  mins,
  themeOverrides,
} from "@/assets/js/naiveTimePicker";

const emit = defineEmits(["showLightBox"]);
const props = defineProps({
  actionNow: {
    type: String,
  },
  formName: {
    type: String,
  },
  historyMode: {
    type: Boolean,
    default: false,
  },
  reset: {
    type: Number,
    default: 0,
  },
});

watch(props, async () => {
  if (props.reset > 0) {
    await init();
  }
});

// 按鈕權限
const routeLimit_Option = computed(() =>
  routeInfo.value.find((item) => item.menuName === "OptionList")
);

const routeLimit_Company = computed(() =>
  routeInfo.value.find((item) => item.menuName === "CompanyList")
);

// route
const route = useRoute();
const router = useRouter();
const companyId = Number(route.params.companyId);
const clocktimeId = Number(route.params.clocktimeId);
const clocktimeHistoryId = Number(route.params.clocktimeHistoryId);

// store clocktime
const store = useStoreCheckIn();
const {
  param_historyTime,
  data_historyTime,
  options_init: data_options,
  res_checkIn,
} = storeToRefs(store);
const {
  getClocktimeHistoryAsync,
  postClocktimeAsync,
  putClocktimeHistoryAsync,
} = store;

// store dropdown
const commonStore = useStoreDropdowns();
const {
  getResultDropdownCompany: companyDropdown,
  getResultDropdownWorkType: workTypeDropdown,
  getResultDropdownWorkOvertimeMoneyType: overtimeMoneyTypeDropdown,
  getResultDropdownClockWorkOvertimePayMethod: overtimePayMethodDropdown,
} = storeToRefs(commonStore);
const {
  actionGetDropdownCompanyAsync: getCompanyDropdown,
  actionGetDropdownWorkTypeAsync: getWorkTypeDropdown,
  actionGetDropdownClockWorkOvertimePayMethodAsync: getOvertimePayMethod,
  actionGetDropdownWorkovertimeMoneyTypeAsync: getOvertimeMoneyType,
} = commonStore;

const schema = computed(() => {
  if (data_options.value.workType !== "02") {
    return Yup.object().shape({
      companyId: Yup.string().nullable().required("此為必填欄位"),
      clocktimeName: Yup.string().required("此為必填欄位"),
      effectDate: Yup.mixed().test(
        "time_required",
        "此為必填欄位",
        (value) => data_options.value.effectDate
      ),
      workType: Yup.mixed().test(
        "dropdown_required",
        "此為必填欄位",
        (value) => value
      ),
      shiftStart: Yup.mixed().test(
        "time_required",
        "此為必填欄位",
        () => data_options.value.shiftStart
      ),
      shiftEnd: Yup.mixed().test(
        "time_required",
        "此為必填欄位",
        () => data_options.value.shiftEnd
      ),
      breaktimeStart: Yup.mixed().test(
        "time_required",
        "此為必填欄位",
        () => data_options.value.breaktimeStart
      ),
      breaktimeEnd: Yup.mixed().test(
        "time_required",
        "此為必填欄位",
        () => data_options.value.breaktimeStart
      ),
      clockTypeList: Yup.mixed().test(
        "checkbox_test",
        "此為必填欄位",
        (value) => {
          if (value && value.length) {
            return true;
          }
        }
      ),
      workOvertime: Yup.mixed().test(
        "time_required",
        "此為必填欄位",
        (value) => data_options.value.workOvertime
      ),
      workOvertimeLeastHours: Yup.string().nullable().required("此為必填欄位"),
    });
  } else {
    return Yup.object().shape({
      companyId: Yup.string().nullable().required("此為必填欄位"),
      clocktimeName: Yup.string().required("此為必填欄位"),
      effectDate: Yup.mixed().test(
        "time_required",
        "此為必填欄位",
        (value) => data_options.value.effectDate
      ),
      workType: Yup.mixed().test(
        "dropdown_required",
        "此為必填欄位",
        (value) => value
      ),
      clockTypeList: Yup.mixed().test(
        "checkbox_test",
        "此為必填欄位",
        (value) => {
          if (value && value.length) {
            return true;
          }
        }
      ),
      workOvertimeLeastHours: Yup.string().nullable().required("此為必填欄位"),
    });
  }
});

// 新增打卡時段
const minDate = computed(() => {
  return props.historyMode
    ? dayjs().add(1, "day").format("YYYY-MM-DD")
    : new Date();
});
// 生效日期判斷
const effectedEdit = computed(() => {
  if (props.actionNow === "Edit") {
    if (props.actionNow === "Edit" && data_options.value.isCurrent) {
      return true;
    } else {
      return false;
    }
  } else {
    return false;
  }
});

// data_object
const mins_exclude0 = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
// const data_options = ref({
//   clocktimeHistoryId: null,
//   clocktimeId: null,
//   companyId: null,
//   clocktimeName: "", //規則名稱
//   effectDate: "", //生效日期
//   workType: "", //上班類型，01 02

//   shiftStart: null,
//   shiftEnd: null,

//   flexible: false,
//   flexibleMinute: 10,
//   flexibleEarlieMinute: 10,

//   breaktimeStart: null,
//   breaktimeEnd: null,

//   //實際工時須扣除時間
//   breaktimeHourStatus: false,
//   breaktimeHour: 1,
//   opt_breaktimeHour: 1,

//   // 實際工時計算
//   actualWorkHourCount: 1,
//   spillOverMinute: 10, // 分鐘
//   correctionHour: 0.5, // 小時
//   opt_spillOverMinute: 10, // 分鐘
//   opt_correctionHour: 0.5, // 小時

//   // --------

//   isFreeClock: false,
//   clockTypeList: ["01", "02", "03"], //修改前 ["IP", "GPS"]
//   clockType: "",
//   workOvertime: null, //加班起算時間

//   // --------
//   overtimeLimitType: 1, //最後選了哪個選項
//   workOvertimeMonthlyLimit: 0, // 每月加班時數限制，把選項的monthTotalHour 匯進這個選項
//   monthTotalHour1: 46,
//   monthTotalHour2: 46,
//   monthTotalHour3: 46,

//   workOvertimeDailyLimit: 0, // 每日加班時數限制
//   workOvertimeFirstDate: 0, // 起算日
//   workOvertimeSeasonFirstMonth: null, // 季度以哪個月計算
//   workOvertimeSeasonlyLimit: null, //每季加班時數限制

//   opt_workOvertimeDailyLimit: 4, // 每日加班時數限制
//   opt_workOvertimeFirstDate: 15,
//   opt_workOvertimeSeasonFirstMonth: 1,
//   opt_workOvertimeSeasonlyLimit: 138,

//   workhourLimit: 12, // 申請加班檢查
//   workOvertimeLeastHours: 1, // 最小加班單位

//   clockWorkOvertimePayMethod: "01", // 加班給付
//   // 非固定工時
//   overParttimeHour: 0,
//   workovertimeMoneyType: "",
//   opt_overParttimeHour: 1,
//   opt_workovertimeMoneyType: "01",

//   isGooutAutoCheckClock: false,
//   isFormatEarlyLateAlert: false,
//   earlyAlert: false,
//   earlyClock: null,
//   lateAlert: false,
//   lateClock: null,

//   opt_earlyClock: 10,
//   opt_lateClock: 10,

//   isLatePenalty: false,

//   clockAmendTimeLimitType: false,
//   clockAmendTimeLimit: null,
//   opt_clockAmendTimeLimit: 15,

//   clockAmendCountLimitType: false,
//   clockAmendCountLimit: null,
//   opt_clockAmendCountLimit: 15,
// });

// const schema = computed(() => {
//   if (data_options.value.workType !== "02") {
//     return Yup.object().shape({
//       companyId: Yup.string().nullable().required("此為必填欄位"),
//       clocktimeName: Yup.string().required("此為必填欄位"),
//       effectDate: Yup.mixed().test(
//         "time_required",
//         "此為必填欄位",
//         (value) => data_options.value.effectDate
//       ),
//       workType: Yup.mixed().test(
//         "dropdown_required",
//         "此為必填欄位",
//         (value) => value
//       ),
//       shiftStart: Yup.mixed().test(
//         "time_required",
//         "此為必填欄位",
//         () => data_options.value.shiftStart
//       ),
//       shiftEnd: Yup.mixed().test(
//         "time_required",
//         "此為必填欄位",
//         () => data_options.value.shiftEnd
//       ),
//       breaktimeStart: Yup.mixed().test(
//         "time_required",
//         "此為必填欄位",
//         () => data_options.value.breaktimeStart
//       ),
//       breaktimeEnd: Yup.mixed().test(
//         "time_required",
//         "此為必填欄位",
//         () => data_options.value.breaktimeStart
//       ),
//       clockTypeList: Yup.mixed().test(
//         "checkbox_test",
//         "此為必填欄位",
//         (value) => {
//           if (value && value.length) {
//             return true;
//           }
//         }
//       ),
//       workOvertime: Yup.mixed().test(
//         "time_required",
//         "此為必填欄位",
//         (value) => data_options.value.workOvertime
//       ),
//       workOvertimeLeastHours: Yup.string().nullable().required("此為必填欄位"),
//     });
//   } else {
//     return Yup.object().shape({
//       companyId: Yup.string().nullable().required("此為必填欄位"),
//       clocktimeName: Yup.string().required("此為必填欄位"),
//       effectDate: Yup.string().nullable().required("此為必填欄位"),
//       workType: Yup.mixed().test(
//         "dropdown_required",
//         "此為必填欄位",
//         (value) => value
//       ),
//       clockTypeList: Yup.mixed().test(
//         "checkbox_test",
//         "此為必填欄位",
//         (value) => {
//           if (value && value.length) {
//             return true;
//           }
//         }
//       ),
//       workOvertimeLeastHours: Yup.string().nullable().required("此為必填欄位"),
//     });
//   }
// });

const format = (date) => {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  return `${year}/${month}/${day}`;
};

// 時間 小時 vs 分鐘
const breakStartHour = computed(() =>
  Number(data_options.value.breaktimeStart?.split(":")[0])
);
const breakStartMin = computed(() =>
  Number(data_options.value.breaktimeStart?.split(":")[1])
);
const breakEndHour = computed(() =>
  Number(data_options.value.breaktimeEnd?.split(":")[0])
);
const breakEndMin = computed(() =>
  Number(data_options.value.breaktimeEnd?.split(":")[1])
);
const shiftStartHour = computed(() =>
  Number(data_options.value.shiftStart?.split(":")[0])
);
const shiftStartMin = computed(() =>
  Number(data_options.value.shiftStart?.split(":")[1])
);
const shiftEndHour = computed(() =>
  Number(data_options.value.shiftEnd?.split(":")[0])
);
const shiftEndMin = computed(() =>
  Number(data_options.value.shiftEnd?.split(":")[1])
);

// 工時 computed
const dayTime = computed(() => {
  const breakStart = breakStartHour.value * 60 + breakStartMin.value;
  const breakEnd = breakEndHour.value * 60 + breakEndMin.value;
  const shiftStart = shiftStartHour.value * 60 + shiftStartMin.value;
  const shiftEnd = shiftEndHour.value * 60 + shiftEndMin.value;

  const raw =
    Math.round(((shiftEnd - shiftStart - (breakEnd - breakStart)) / 60) * 10) /
    10;
  return !!raw ? raw : 0;
});

// 每日 加班時數 coda
const data_DOLHr = ref(0);
const data_DOLPoint = ref(0);
const option_DOLHr = computed(() => {
  const coda = 12 - dayTime.value;
  const hr = Number(coda.toString().split(".")[0]);
  return !!dayTime.value ? hr : 0;
});

const option_DOLPoint = computed(() => {
  const coda = 12 - dayTime.value;
  const hr = Number(coda.toString().split(".")[0]);
  const point = Number(coda.toString().split(".")[1]);

  if (data_DOLHr.value === hr && !!point) return point;
  else if (data_DOLHr.value === hr && !point) return 0;
  else return 9;
});

const formSubmit = async (value) => {
  const target = data_options.value;

  if (target.workType === "01") {
    Object.keys(target).map((key) => {
      if (key === "flexible" && !target[key]) {
        target.flexibleMinute = 0;
        target.flexibleEarlieMinute = 0;
        return;
      }

      if (key === "clockTypeList") {
        target.clockType = target[key].join();
        return;
      }

      if (key === "overtimeLimitType") {
        if (target[key] === 1) {
          target.workOvertimeMonthlyLimit = target.monthTotalHour1;
          target.workOvertimeDailyLimit = target.opt_workOvertimeDailyLimit;
          target.workOvertimeFirstDate = 0;
          target.workOvertimeSeasonFirstMonth = 0;
          target.workOvertimeSeasonlyLimit = 0;
        } else if (target[key] === 2) {
          target.workOvertimeMonthlyLimit = target.monthTotalHour2;
          target.workOvertimeFirstDate = target.opt_workOvertimeFirstDate;
          target.workOvertimeDailyLimit = 0;
          target.workOvertimeSeasonFirstMonth = 0;
          target.workOvertimeSeasonlyLimit = 0;
        } else if (target[key] === 3) {
          target.workOvertimeMonthlyLimit = target.monthTotalHour3;
          target.workOvertimeSeasonFirstMonth =
            target.opt_workOvertimeSeasonFirstMonth;
          target.workOvertimeSeasonlyLimit =
            target.opt_workOvertimeSeasonlyLimit;
          target.workOvertimeDailyLimit = 0;
          target.workOvertimeFirstDate = 0;
        }
      }

      if (key === "earlyAlert") {
        if (target[key]) {
          target.earlyClock = target.opt_earlyClock;
          return;
        } else {
          target.earlyClock = 0;
          return;
        }
      }

      if (key === "lateAlert") {
        if (target[key]) {
          target.lateClock = target.opt_lateClock;
          return;
        } else {
          target.lateClock = 0;
          return;
        }
      }

      if (key === "clockAmendTimeLimitType") {
        if (target[key]) {
          target.clockAmendTimeLimit = target.opt_clockAmendTimeLimit;
          return;
        } else {
          target.clockAmendTimeLimit = 0;
          return;
        }
      }

      if (key === "clockAmendCountLimitType") {
        if (target[key]) {
          target.clockAmendCountLimit = target.opt_clockAmendCountLimit;
          return;
        } else {
          target.clockAmendCountLimit = null;
          return;
        }
      }
    });

    if (!target.earlyAlert && !target.lateAlert)
      target.isFormatEarlyLateAlert = false;
  } else {
    target.shiftStart = "09:00";
    target.shiftEnd = "18:00";
    target.breaktimeStart = "12:00";
    target.breaktimeEnd = "13:00";
    target.flexibleMinute = 0;
    target.flexibleEarlieMinute = 0;
    target.workOvertime = "19:00";

    Object.keys(target).map((key) => {
      if (key === "clockTypeList") {
        target.clockType = target[key].join();
        return;
      }

      if (key === "overtimeLimitType") {
        if (target[key] === 1) {
          target.workOvertimeMonthlyLimit = target.monthTotalHour1;
          target.workOvertimeDailyLimit = target.opt_workOvertimeDailyLimit;
          target.workOvertimeFirstDate = 0;
          target.workOvertimeSeasonFirstMonth = 0;
          target.workOvertimeSeasonlyLimit = 0;
        } else if (target[key] === 2) {
          target.workOvertimeMonthlyLimit = target.monthTotalHour2;
          target.workOvertimeFirstDate = target.opt_workOvertimeFirstDate;
          target.workOvertimeDailyLimit = 0;
          target.workOvertimeSeasonFirstMonth = 0;
          target.workOvertimeSeasonlyLimit = 0;
        } else if (target[key] === 3) {
          target.workOvertimeMonthlyLimit = target.monthTotalHour3;
          target.workOvertimeSeasonFirstMonth =
            target.opt_workOvertimeSeasonFirstMonth;
          target.workOvertimeSeasonlyLimit =
            target.opt_workOvertimeSeasonlyLimit;
          target.workOvertimeDailyLimit = 0;
          target.workOvertimeFirstDate = 0;
        }
      }

      if (key === "earlyAlert") {
        if (target[key]) {
          target.earlyClock = target.opt_earlyClock;
          return;
        } else {
          target.earlyClock = 0;
          return;
        }
      }

      if (key === "lateAlert") {
        if (target[key]) {
          target.lateClock = target.opt_lateClock;
          return;
        } else {
          target.lateClock = 0;
          return;
        }
      }

      if (key === "clockAmendTimeLimitType") {
        if (target[key]) {
          target.clockAmendTimeLimit = target.opt_clockAmendTimeLimit;
          return;
        } else {
          target.clockAmendTimeLimit = 0;
          return;
        }
      }

      if (key === "clockAmendCountLimitType") {
        if (target[key]) {
          target.clockAmendCountLimit = target.opt_clockAmendCountLimit;
          return;
        } else {
          target.clockAmendCountLimit = null;
          return;
        }
      }

      if (key === "breaktimeHourStatus") {
        if (target[key]) {
          target.breaktimeHour = target.opt_breaktimeHour;

          return;
        } else {
          target.breaktimeHour = 0;
          return;
        }
      }

      if (key === "actualWorkHourCount") {
        if (target[key] === 1) {
          target.spillOverMinute = null;
          target.correctionHour = null;
        } else if (target[key] === 2) {
          target.spillOverMinute = target.opt_spillOverMinute;
          target.correctionHour = target.opt_correctionHour;
        } else if (target[key] === 3) {
          target.spillOverMinute = 1;
          target.correctionHour = 1;
        } else if (target[key] === 4) {
          target.spillOverMinute = 1;
          target.correctionHour = 0;
        }
      }

      if (key === "clockWorkOvertimePayMethod") {
        if (target[key] === "01") {
          target.overParttimeHour = 0;
          target.workovertimeMoneyType = "";
        } else {
          target.overParttimeHour = target.opt_overParttimeHour;
          target.workovertimeMoneyType = target.opt_workovertimeMoneyType;
        }
      }
    });

    if (!target.earlyAlert && !target.lateAlert)
      target.isFormatEarlyLateAlert = false;
  }

  data_options.value.effectDate = new Date(
    data_options.value.effectDate
  ).toLocaleDateString();
  data_options.value.updateEffectDate = data_options.value.effectDate
    ? data_options.value.effectDate
    : "";

  if (props.actionNow === "Add" || props.actionNow === "Copy") {
    document.querySelector("body").classList.add("loading");
    await postClocktimeAsync(data_options.value);
    emit("showLightBox", true, res_checkIn.value.errorMessage);
    document.querySelector("body").classList.remove("loading");
  } else {
    document.querySelector("body").classList.add("loading");
    await putClocktimeHistoryAsync(data_options.value);
    emit("showLightBox", true, res_checkIn.value.errorMessage);
    document.querySelector("body").classList.remove("loading");
  }
};

const onInvalidSubmit = ({ values, errors, results }) => {
  if (
    Object.keys(errors).includes(
      "clocktimeName" ||
      "companyId" ||
      "effectDate" ||
      "workType" ||
      "shiftStart" ||
      "shiftEnd"
    )
  ) {
    scrollTo(200);
    return;
  } else if (Object.keys(errors).includes("breaktimeStart" || "breaktimeEnd")) {
    scrollTo(700);
    return;
  } else if (Object.keys(errors).includes("workOvertime")) {
    scrollTo(1000);
    return;
  }

  function scrollTo(scrollY) {
    window.scrollTo({
      top: scrollY,
      left: 0,
      behavior: "smooth",
    });
  }
};

const init = async () => {
  document.querySelector("body").classList.add("loading");

  await Promise.all([
    getCompanyDropdown(),
    getWorkTypeDropdown(),
    getOvertimePayMethod(),
    getOvertimeMoneyType(),
  ]);

  if (props.historyMode) {
    data_options.value.companyId = companyId;
    data_options.value.clocktimeId = clocktimeId;
  }

  if (props.actionNow !== "Add") {
    data_options.value.companyId = companyId;
    param_historyTime.value.clocktimeId = clocktimeId;
    param_historyTime.value.clocktimeHistoryId = clocktimeHistoryId;
    await getClocktimeHistoryAsync();
    transHistoryData(data_historyTime.value.info, data_options.value);

    const option_DOL = data_options.value.workOvertimeDailyLimit
      .toString()
      .split(".");
    data_DOLHr.value = option_DOL[0];
    data_DOLPoint.value = !!option_DOL[1] ? option_DOL[1] : 0;
  }

  if (props.actionNow === "Copy") {
    data_options.value.clocktimeHistoryId = null;
  }
  document.querySelector("body").classList.remove("loading");
};

onMounted(async () => {
  await init();
});

onBeforeRouteLeave(async (to) => {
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
  } else {
    data_options.value = {
      clocktimeHistoryId: null,
      clocktimeId: null,
      companyId: null,
      clocktimeName: "", //規則名稱
      isCurrent: false, // 正在生效否
      effectDate: "", //生效日期
      workType: "", //上班類型，01 02

      shiftStart: null,
      shiftEnd: null,

      flexible: false,
      flexibleMinute: 10,
      flexibleEarlieMinute: 10,

      breaktimeStart: null,
      breaktimeEnd: null,

      //實際工時須扣除時間
      breaktimeHourStatus: false,
      breaktimeHour: 1,
      opt_breaktimeHour: 1,

      // 實際工時計算
      actualWorkHourCount: 1,
      spillOverMinute: 10, // 分鐘
      correctionHour: 0.5, // 小時
      opt_spillOverMinute: 10, // 分鐘
      opt_correctionHour: 0.5, // 小時

      // --------
      isFreeClock: false,
      // clockTypeList: ["01", "02", "03"], //修改前 ["IP", "GPS"]
      clockTypeList: ["01", "02"], //修改前 ["IP", "GPS"]
      clockType: "",
      workOvertime: null, //加班起算時間

      // --------
      overtimeLimitType: 1, //最後選了哪個選項
      workOvertimeMonthlyLimit: 0, // 把選項的monthTotalHour 匯進這個選項
      monthTotalHour1: 46,
      monthTotalHour2: 46,
      monthTotalHour3: 46,

      workOvertimeDailyLimit: 0, // 每日加班時數限制
      workOvertimeFirstDate: 0, // 起算日
      workOvertimeSeasonFirstMonth: null, // 季度以哪個月計算
      workOvertimeSeasonlyLimit: null, //每季加班時數限制

      opt_workOvertimeDailyLimit: 4, // 每日加班時數限制
      opt_workOvertimeFirstDate: 15,
      opt_workOvertimeSeasonFirstMonth: 1,
      opt_workOvertimeSeasonlyLimit: 138,

      workhourLimit: 12, // 申請加班檢查
      workOvertimeLeastHours: 1, // 最小加班單位

      clockWorkOvertimePayMethod: "01", // 加班給付
      // 非固定工時
      overParttimeHour: 0,
      workovertimeMoneyType: "",
      opt_overParttimeHour: 1,
      opt_workovertimeMoneyType: "01",

      isGooutAutoCheckClock: false,
      isFormatEarlyLateAlert: false,
      earlyAlert: false,
      earlyClock: null,
      lateAlert: false,
      lateClock: null,
      opt_earlyClock: 10,
      opt_lateClock: 10,

      isLatePenalty: false,
      isEarlyLateClockFixed: false,

      clockAmendTimeLimitType: false,
      clockAmendTimeLimit: null,
      opt_clockAmendTimeLimit: 15,

      clockAmendCountLimitType: false,
      clockAmendCountLimit: null,
      opt_clockAmendCountLimit: 15,
    };
  }
});

// timepicker ------------------------------------------------
// 上班/下班自己比較
const shiftStartHourDisabled = (hour) => {
  if (data_options.value.shiftEnd) {
    return hour > shiftEndHour.value;
  }
};
const shiftStartMinDisabled = (min, selectedHour) => {
  if (selectedHour === Number(shiftEndHour.value)) {
    return min >= shiftEndMin.value;
  }
};

const shiftEndHourDisabled = (hour) => {
  if (data_options.value.shiftStart) {
    return hour < shiftStartHour.value;
  }
};
const shiftEndMinDisabled = (min, selectedHour) => {
  if (selectedHour === Number(shiftStartHour.value)) {
    return min <= shiftStartMin.value;
  }
};

// 上下班/休息時間互相比較
const breakBlockHr = computed(() => {
  // 開頭
  const sort1 = hrs.filter((item) => {
    return item >= shiftStartHour.value;
  });

  // 結尾
  const sort2 = sort1.filter((item) => {
    if (shiftEndMin.value === 0) {
      return item < shiftEndHour.value;
    } else {
      return item <= shiftEndHour.value;
    }
  });

  return sort2;
});

const breakStartBlockMin = computed(() => {
  if (shiftStartHour.value === breakStartHour.value) {
    const sort = mins.filter((item) => {
      return item > shiftStartMin.value;
    });
    return sort;
  } else {
    return mins;
  }
});

const breakEndBlockMin = computed(() => {
  if (shiftEndHour.value === breakEndHour.value) {
    const sort = mins.filter((item) => {
      return item < shiftEndMin.value;
    });
    return sort;
  } else {
    return mins;
  }
});

// 休息開始與結束自己比較
const breakStartHourDisabled = (hour) => {
  if (data_options.value.breaktimeEnd) {
    return hour > breakEndHour.value;
  }
};

const breakStartMinDisabled = (min, selectedHour) => {
  if (selectedHour === Number(breakEndHour.value)) {
    return min >= breakEndMin.value;
  }
};

const breakEndHourDisabled = (hour) => {
  if (data_options.value.breaktimeStart) {
    return hour < breakStartHour.value;
  }
};
const breakEndMinDisabled = (min, selectedHour) => {
  if (selectedHour === Number(breakStartHour.value)) {
    return min <= breakStartMin.value;
  }
};

const overtimeStartHourDisabled = (hour) => {
  if (data_options.value.shiftEnd) {
    return hour < shiftEndHour.value;
  }
};

const overtimeStartMinDisabled = (min, selectedHour) => {
  if (selectedHour === Number(shiftEndHour.value)) {
    return min <= shiftEndMin.value;
  }
};

// function
const clearBreakTime = () => {
  data_options.value.breaktimeStart = null;
  data_options.value.breaktimeEnd = null;
};

function transHistoryData(source, target) {
  Object.keys(target).map((key) => {
    if (key === "flexible") {
      target.flexible = !!(
        source.flexibleEarlieMinute || source.flexibleMinute
      );
    }
    if (key === "workOvertimeMonthlyLimit") {
      target.monthTotalHour1 = source[key];
      target.monthTotalHour2 = source[key];
      target.monthTotalHour3 = source[key];
    }
    if (key === "workOvertimeDailyLimit") {
      if (!!source[key]) {
        target.opt_workOvertimeDailyLimit = source[key];
      }
    }
    if (key === "workOvertimeFirstDate") {
      if (!!source[key]) {
        target.opt_workOvertimeFirstDate = source[key];
      }
    }
    if (key === "workOvertimeSeasonFirstMonth") {
      if (!!source[key]) {
        target.opt_workOvertimeSeasonFirstMonth = source[key];
      }
    }
    if (key === "workOvertimeSeasonlyLimit") {
      if (!!source[key]) {
        target.opt_workOvertimeSeasonlyLimit = source[key];
      }
    }
    if (key === "clockType") {
      target.clockTypeList = source[key].split(",");
      return;
    }
    if (key === "breaktimeHour") {
      if (!!source[key]) {
        target.opt_breaktimeHour = source[key];
        target.breaktimeHourStatus = true;
      }
    }
    if (key === "correctionHour") {
      if (source[key]) {
        target.opt_correctionHour = source[key];
      }
    }
    if (key === "spillOverMinute") {
      if (source[key]) {
        target.opt_spillOverMinute = source[key];
      }
    }
    if (key === "earlyClock") {
      target.earlyAlert = !!source[key];
      if (!!source[key]) {
        // target.earlyAlert = true;
        target.opt_earlyClock = source[key];
      }
    }
    if (key === "lateClock") {
      target.lateAlert = !!source[key];
      if (!!source[key]) {
        // target.lateAlert = true;
        target.opt_lateClock = source[key];
      }
    }
    if (key === "overParttimeHour") {
      if (!!source[key]) {
        target.opt_overParttimeHour = source[key];
      }
    }
    if (key === "workovertimeMoneyType") {
      if (!!source[key]) {
        target.opt_workovertimeMoneyType = source[key];
      }
    }
    if (key === "clockAmendTimeLimit") {
      // if (source[key]) {
      //   target.clockAmendTimeLimitType = true;
      //   target.opt_clockAmendTimeLimit = source.clockAmendTimeLimit;
      // }
      if (source[key] !== undefined && source[key] !== null) {
        target.clockAmendTimeLimitType = Number(source[key]) > 0;
        target.opt_clockAmendTimeLimit = Number(source[key]) || 0;
      }
    }
    if (key === "clockAmendCountLimit") {
      // if (source[key]) {
      //   target.clockAmendCountLimitType = true;
      //   target.opt_clockAmendCountLimit = source.clockAmendCountLimit;
      // }
      if (source[key] !== undefined && source[key] !== null) {
        target.clockAmendCountLimitType = Number(source[key]) > 0;
        target.opt_clockAmendCountLimit = Number(source[key]) || 0;
      }
    }

    if (source[key] === undefined) return;

    target[key] = source[key];
  });

  if (source.spillOverMinute === 1 && source.correctionHour === 1) {
    target.actualWorkHourCount = 3;
  } else if (source.spillOverMinute === 1 && source.correctionHour === 0) {
    target.actualWorkHourCount = 4;
  } else if (!source.spillOverMinute && !source.correctionHour) {
    target.actualWorkHourCount = 1;
  } else {
    target.actualWorkHourCount = 2;
  }

  if (!!source.workOvertimeDailyLimit) {
    target.overtimeLimitType = 1;
  } else if (!!source.workOvertimeFirstDate) {
    target.overtimeLimitType = 2;
  } else {
    target.overtimeLimitType = 3;
  }
}

function numberOnly(event, lengthLimit) {
  const keysAllowed = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "."];
  const keyPressed = event.key;

  if (
    !keysAllowed.includes(keyPressed) ||
    event.target.value.length >= lengthLimit
  ) {
    event.preventDefault();
  }
}
</script>

<template>
  <Form :id="formName" :name="formName" @submit="formSubmit" @invalid-submit="onInvalidSubmit" @keydown.enter.prevent=""
    :validation-schema="schema" v-slot="{ errors }">
    <div class="content_main">
      <div class="label_form" :class="{ stop_event_row_content: actionNow === 'View' }">
        <!-- 公司名稱 -->
        <div class="row_type">
          <div class="row_title d_rwd_none">公司名稱</div>
          <div class="row_content c2">
            <div class="select_box" :class="{
              type_red: errors.companyId,
              stop_event: actionNow !== 'Add',
            }">
              <label class="select_main">
                <Field as="select" name="companyId" required v-model.number="data_options.companyId">
                  <template v-for="company in companyDropdown?.infos" :key="company.value">
                    <option :value="company.value">{{ company.text }}</option>
                  </template>
                </Field>
                <b class="title">公司名稱</b>
                <ShowSvg name="arrow_b" />
              </label>
              <span v-show="errors.companyId" class="remind_text">{{
                errors.companyId
              }}</span>
            </div>
          </div>
        </div>

        <!-- 規則名稱 -->
        <div class="row_type">
          <div class="row_title d_rwd_none">規則名稱</div>
          <div class="row_content c2">
            <div class="text_box" :class="{ type_red: errors.clocktimeName }">
              <label class="text_main">
                <Field name="clocktimeName" required type="text" v-model="data_options.clocktimeName">
                </Field>
                <b class="title">規則名稱</b>
              </label>
              <span v-show="errors.clocktimeName" class="remind_text">{{
                errors.clocktimeName
              }}</span>
            </div>
          </div>
        </div>

        <!-- 生效日期 -->
        <div class="row_type">
          <div class="row_title d_rwd_none">生效日期</div>
          <div class="row_content c2">
            <div class="text_box date" :class="{
              type_red: errors.effectDate,
              stop_event: effectedEdit,
            }">
              <label class="text_main has_date">
                <Field type="date" v-slot="{ field }" name="effectDate">
                  <Datepicker v-model="data_options.effectDate" v-bind="field" class="date_picker_fit" week-start="0"
                    :class="{ haveVal: data_options.effectDate }" :enableTimePicker="false" :format="format"
                    :min-date="minDate" autoApply hideOffsetDates locale="zh-TW" nowButtonLabel="TODAY" showNowButton>
                    <!-- @update:model-value="overtimeDateChange" -->
                    <template #input-icon>
                      <ShowSvg name="date2" />
                    </template>
                  </Datepicker>
                </Field>

                <b class="title" :class="{ focus: data_options.effectDate }">生效日期</b>
              </label>
              <span v-show="errors.effectDate" class="remind_text">{{
                errors.effectDate
              }}</span>
            </div>
          </div>
        </div>

        <!-- 上班類型 -->
        <div class="row_type">
          <div class="row_title d_rwd_none">上班類型</div>
          <div class="row_content c2">
            <div class="select_box" :class="{ type_red: errors.workType }">
              <label class="select_main">
                <Field as="select" name="workType" required v-model="data_options.workType">
                  <template v-for="workType in workTypeDropdown?.infos" :key="workType.value">
                    <option :value="workType.value">{{ workType.text }}</option>
                  </template>
                </Field>
                <b class="title">上班類型</b>
                <ShowSvg name="arrow_b" />
              </label>
              <span v-show="errors.workType" class="remind_text">{{
                errors.workType
              }}</span>
            </div>
          </div>
        </div>

        <!-- 上班時間 -->
        <div class="row_type" v-show="data_options.workType !== '02'">
          <div class="row_title">上班時間</div>
          <div class="row_content c2">
            <div class="text_box" :class="{ type_red: errors.shiftStart }">
              <label class="text_main">
                <NConfigProvider :theme-overrides="themeOverrides">
                  <Field type="time" name="shiftStart" v-slot="{ field }">
                    <NTimePicker v-model:formatted-value="data_options.shiftStart" value-format="HH:mm" format="HH:mm"
                      placeholder="" :actions="[null]" :minutes="mins" @blur="blur" @focus="focusStatus" v-bind="field"
                      :is-hour-disabled="shiftStartHourDisabled" :is-minute-disabled="shiftStartMinDisabled"
                      @update:value="clearBreakTime()" :input-readonly="true">
                      <template #icon>
                        <ShowSvg name="clock-wide" />
                      </template>
                    </NTimePicker>
                  </Field>
                </NConfigProvider>

                <span v-show="errors.shiftStart" class="remind_text">{{
                  errors.shiftStart
                }}</span>

                <b class="title" :class="{ focus: data_options.shiftStart }">開始時間</b>
              </label>
            </div>

            <div class="text_box" :class="{ type_red: errors.shiftEnd }">
              <label class="text_main">
                <NConfigProvider :theme-overrides="themeOverrides">
                  <Field type="time" name="shiftEnd" v-slot="{ field }">
                    <NTimePicker v-model:formatted-value="data_options.shiftEnd" value-format="HH:mm" format="HH:mm"
                      placeholder="" :actions="[null]" :minutes="mins" @blur="blur" @focus="focusStatus" v-bind="field"
                      :is-hour-disabled="shiftEndHourDisabled" :is-minute-disabled="shiftEndMinDisabled"
                      @update:value="clearBreakTime()" :input-readonly="true">
                      <template #icon>
                        <ShowSvg name="clock-wide" />
                      </template>
                    </NTimePicker>
                  </Field>
                </NConfigProvider>

                <span v-show="errors.shiftEnd" class="remind_text">{{
                  errors.shiftEnd
                }}</span>

                <b class="title" :class="{ focus: data_options.shiftEnd }">結束時間</b>
              </label>
            </div>
          </div>
        </div>

        <!-- 上班彈性時間 -->
        <div class="row_type" v-if="data_options.workType !== '02'">
          <div class="row_title">上班彈性時間</div>
          <div class="row_content">
            <div class="radio_box full">
              <div class="radio_main flex_column">
                <label>
                  <input type="radio" name="flexible" :value="false" v-model="data_options.flexible" />
                  <b></b>
                  無
                </label>
                <div class="has_describe">
                  <label class="flex_wrap">
                    <input type="radio" name="flexible" :value="true" v-model="data_options.flexible" />
                    <b></b>
                    是
                    <div class="describe_content has_dot" :class="{ disabled: !data_options.flexible }">
                      <div class="d_flex aic flex_wrap">
                        可提前
                        <div class="select_box">
                          <label class="select_main">
                            <select v-model="data_options.flexibleEarlieMinute">
                              <option :value="0">0</option>
                              <template v-for="min in mins_exclude0" :key="min">
                                <option :value="min">{{ min }}</option>
                              </template>
                            </select>
                            <ShowSvg name="arrow_b" />
                          </label>
                        </div>
                        分鐘
                      </div>
                      <div class="d_flex aic flex_wrap">
                        或延後
                        <div class="select_box">
                          <label class="select_main">
                            <select v-model="data_options.flexibleMinute">
                              <option :value="0">0</option>
                              <template v-for="min in mins_exclude0" :key="min">
                                <option :value="min">{{ min }}</option>
                              </template>
                            </select>
                            <ShowSvg name="arrow_b" />
                          </label>
                        </div>
                        分鐘上班。
                      </div>
                    </div>
                  </label>
                </div>
              </div>
            </div>
            <div class="reminder full">
              <ShowSvg name="warn" />
              注意：彈性上班時間與休息時間交集時失效。
            </div>
          </div>
        </div>

        <!-- 休息時間 -->
        <div class="row_type" v-show="data_options.workType !== '02'">
          <div class="row_title">休息時間</div>
          <div class="row_content has_option_remind c2">
            <p v-if="!data_options.shiftStart || !data_options.shiftEnd" class="option_remind">
              請先填寫上班時間
            </p>
            <div class="text_box" :class="{
              type_red: errors.breaktimeStart,
              disabled: !data_options.shiftStart || !data_options.shiftEnd,
            }">
              <label class="text_main">
                <NConfigProvider :theme-overrides="themeOverrides">
                  <Field type="time" name="breaktimeStart" v-slot="{ field }">
                    <NTimePicker v-model:formatted-value="data_options.breaktimeStart" value-format="HH:mm"
                      format="HH:mm" placeholder="" :actions="[null]" @blur="blur" @focus="focusStatus" v-bind="field"
                      :is-hour-disabled="breakStartHourDisabled" :is-minute-disabled="breakStartMinDisabled"
                      :hours="breakBlockHr" :minutes="breakStartBlockMin" :input-readonly="true">
                      <!-- @update:value="overtimeHoursChange($event)" -->
                      <template #icon>
                        <ShowSvg name="clock-wide" />
                      </template>
                    </NTimePicker>
                  </Field>
                </NConfigProvider>

                <span v-show="errors.breaktimeStart" class="remind_text">{{
                  errors.breaktimeStart
                }}</span>

                <b class="title" :class="{ focus: data_options.breaktimeStart }">開始時間</b>
              </label>
            </div>

            <div class="text_box" :class="{
              type_red: errors.breaktimeEnd,
              disabled: !data_options.shiftStart || !data_options.shiftEnd,
            }">
              <label class="text_main">
                <NConfigProvider :theme-overrides="themeOverrides">
                  <Field type="time" name="breaktimeEnd" v-slot="{ field }">
                    <NTimePicker v-model:formatted-value="data_options.breaktimeEnd" value-format="HH:mm" format="HH:mm"
                      placeholder="" :actions="[null]" @blur="blur" @focus="focusStatus" v-bind="field"
                      :is-hour-disabled="breakEndHourDisabled" :is-minute-disabled="breakEndMinDisabled"
                      :hours="breakBlockHr" :minutes="breakEndBlockMin" :input-readonly="true">
                      <!-- @update:value="overtimeHoursChange($event)" -->
                      <template #icon>
                        <ShowSvg name="clock-wide" />
                      </template>
                    </NTimePicker>
                  </Field>
                </NConfigProvider>

                <span v-show="errors.breaktimeEnd" class="remind_text">{{
                  errors.breaktimeEnd
                }}</span>

                <b class="title" :class="{ focus: data_options.breaktimeEnd }">結束時間</b>
              </label>
            </div>
          </div>
        </div>

        <!-- 工時 -->
        <div class="row_type" v-if="data_options.workType !== '02'">
          <div class="row_title">工時</div>
          <div class="row_content">
            <div class="inline_title_box full">
              <p class="inline_title">{{ dayTime }} hrs</p>
            </div>
            <div class="reminder full" v-if="dayTime > 8">
              <ShowSvg name="warn" />
              高於勞基法基本工時標準
            </div>
            <!-- <div class="reminder full" v-if="dayTime < 4">
                <ShowSvg name="warn" />
                低於勞基法基本工時標準
              </div> -->
          </div>
        </div>

        <!-- 打卡 -->
        <div class="row_type">
          <div class="row_title">打卡</div>
          <div class="row_content">
            <div class="radio_box full">
              <div class="radio_main flex_column">
                <label>
                  <input type="radio" name="isFreeClock" :value="false" v-model="data_options.isFreeClock" />
                  <b></b>
                  需打卡
                </label>
                <div class="has_describe">
                  <label class="flex_wrap">
                    <input type="radio" name="isFreeClock" :value="true" v-model="data_options.isFreeClock"
                      @click="data_options.isGooutAutoCheckClock = false" />
                    <b></b>
                    免打卡
                    <span>（提醒：適用勞基法之人員應備有出勤紀錄）</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 實際工時須扣除時間 -->
        <div class="row_type" v-if="data_options.workType === '02'">
          <div class="row_title">實際工時須扣除時間</div>
          <div class="row_content">
            <div class="radio_box full">
              <div class="radio_main flex_column">
                <label>
                  <input type="radio" name="actualBreakTime" v-model="data_options.breaktimeHourStatus"
                    :value="false" />
                  <b></b>
                  否
                </label>
                <label class="has_describe">
                  <input type="radio" name="actualBreakTime" v-model="data_options.breaktimeHourStatus" :value="true" />
                  <b></b>
                  <div class="describe_content">
                    是，須扣
                    <label class="number_main" :class="{
                      disabled: !data_options.breaktimeHourStatus,
                    }">
                      <input type="number" v-model.number="data_options.opt_breaktimeHour"
                        @keypress="numberOnly($event, 3)" />
                    </label>
                    小時
                  </div>
                </label>
              </div>
            </div>
          </div>
        </div>

        <!-- 實際工時計算 -->
        <div class="row_type" v-if="data_options.workType === '02'">
          <div class="row_title">實際工時計算</div>
          <div class="row_content">
            <div class="radio_box full">
              <div class="radio_main flex_column">
                <!-- 1 -->
                <label>
                  <input type="radio" :value="1" name="actualWorkHourCount"
                    v-model="data_options.actualWorkHourCount" />
                  <b></b>
                  依每日實際總工時加總計之
                </label>

                <!-- 2 -->
                <label class="has_describe">
                  <input type="radio" name="actualWorkHourCount" :value="2"
                    v-model="data_options.actualWorkHourCount" />
                  <b></b>
                  <div class="describe_content">
                    每日實際工時不滿一小時的部份，大於等於
                    <div class="select_box" :class="{
                      disabled: data_options.actualWorkHourCount !== 2,
                    }">
                      <label class="select_main">
                        <select v-model="data_options.opt_spillOverMinute">
                          <template v-for="min in mins_exclude0" :key="min">
                            <option :value="min">{{ min }}</option>
                          </template>
                        </select>
                        <ShowSvg name="arrow_b" />
                      </label>
                    </div>
                    分鐘以
                    <div class="select_box" :class="{
                      disabled: data_options.actualWorkHourCount !== 2,
                    }">
                      <label class="select_main">
                        <select v-model="data_options.opt_correctionHour">
                          <option value="0.5">0.5</option>
                          <option value="1">1</option>
                        </select>
                        <ShowSvg name="arrow_b" />
                      </label>
                    </div>
                    小時計之
                  </div>
                </label>

                <!-- 3 -->
                <label>
                  <input type="radio" :value="3" name="actualWorkHourCount"
                    v-model="data_options.actualWorkHourCount" />
                  <b></b>
                  每日實際工時不滿一小時的部份，一律以一小時計之
                </label>

                <!-- 4 -->
                <label>
                  <input type="radio" :value="4" name="actualWorkHourCount"
                    v-model="data_options.actualWorkHourCount" />
                  <b></b>
                  每日實際工時不滿一小時的部份，一律不計入
                </label>
              </div>
            </div>
          </div>
        </div>

        <!-- 打卡設備 -->
        <div class="row_type">
          <div class="row_title">打卡設備</div>
          <div class="row_content">
            <div class="check_box flex_column full" :class="{ type_red: errors.clockTypeList }">
              <label class="check_main">
                <Field name="clockTypeList" type="checkbox" v-model="data_options.clockTypeList" value="01" />
                <b></b>
                <!-- <span>全選</span> -->
                <span>線上打卡：GPS </span>
              </label>
              <label class="check_main">
                <Field name="clockTypeList" type="checkbox" v-model="data_options.clockTypeList" value="02" />
                <b></b>
                <!-- <span>全選</span> -->
                <span>線上打卡：IP 位址</span>
                <!-- <router-link :to="{name:'CompanyList'}" class="c_main linkuse" v-if="routeLimit_Company?.isRead">IP位址管理</router-link> -->
              </label>
              <!-- <label class="check_main">
                <Field
                  name="clockTypeList"
                  type="checkbox"
                  v-model="data_options.clockTypeList"
                  value="03"
                />
                <b></b>
                <span>使用公司打卡設備，</span>
                <span>如打卡機、門禁系統</span>
                <a href="jacascript:;" class="c_main linkuse">匯出CSV檔案</a>
              </label> -->

              <span v-show="errors.clockTypeList" class="remind_text">{{
                errors.clockTypeList
              }}</span>
            </div>
          </div>
        </div>

        <!-- 加班起算時間 -->
        <div class="row_type" v-show="data_options.workType !== '02'">
          <div class="row_title d_rwd_none">加班起算時間</div>
          <div class="row_content c2">
            <div class="text_box" :class="{ type_red: errors.workOvertime }">
              <label class="text_main">
                <NConfigProvider :theme-overrides="themeOverrides">
                  <Field type="time" name="workOvertime" v-slot="{ field }">
                    <NTimePicker v-model:formatted-value="data_options.workOvertime" value-format="HH:mm" format="HH:mm"
                      placeholder="" :actions="[null]" :minutes="mins" @blur="blur" @focus="focusStatus" v-bind="field"
                      :is-hour-disabled="overtimeStartHourDisabled" :is-minute-disabled="overtimeStartMinDisabled"
                      :input-readonly="true">
                      <template #icon>
                        <ShowSvg name="clock-wide" />
                      </template>
                    </NTimePicker>
                  </Field>
                </NConfigProvider>

                <span v-show="errors.workOvertime" class="remind_text">{{
                  errors.workOvertime
                }}</span>

                <b class="title" :class="{ focus: data_options.workOvertime }">加班起算時間</b>
              </label>
            </div>
          </div>
        </div>

        <!-- 加班時數限制 -->
        <div class="row_type">
          <div class="row_title">加班時數限制</div>
          <div class="row_content has_option_remind">
            <div v-if="
              (!data_options.shiftStart ||
                !data_options.shiftEnd ||
                !data_options.breaktimeStart ||
                !data_options.breaktimeEnd) &&
              data_options.workType !== '02'
            " class="option_remind">
              請先填寫「上班時間」、「休息時間」欄位
            </div>

            <div class="mix_box flex_column" :class="{
              disabled:
                (!data_options.shiftStart ||
                  !data_options.shiftEnd ||
                  !data_options.breaktimeStart ||
                  !data_options.breaktimeEnd) &&
                data_options.workType !== '02',
            }">
              <div class="radio_box full">
                <div class="radio_main flex_column">
                  <!-- 1 -->
                  <label class="has_describe">
                    <input type="radio" name="limitType" :value="1" v-model="data_options.overtimeLimitType" />
                    <b></b>
                    <div class="describe_content">
                      每日不得超過
                      <template v-if="data_options.workType !== '02'">
                        <div class="select_box" :class="{
                          disabled: data_options.overtimeLimitType !== 1,
                        }">
                          <label class="select_main">
                            <select v-model="data_DOLHr">
                              <option :value="0">0</option>
                              <template v-for="hour in option_DOLHr" :key="hour">
                                <option :value="hour">{{ hour }}</option>
                              </template>
                            </select>
                            <ShowSvg name="arrow_b" />
                          </label>
                        </div>
                        .
                        <div class="select_box" :class="{
                          disabled: data_options.overtimeLimitType !== 1,
                        }">
                          <label class="select_main">
                            <select v-model="data_DOLPoint">
                              <option :value="0">0</option>
                              <template v-for="point in option_DOLPoint" :key="point">
                                <option :value="point">{{ point }}</option>
                              </template>
                            </select>
                            <ShowSvg name="arrow_b" />
                          </label>
                        </div>
                      </template>
                      <template v-else>
                        <div class="select_box" :class="{
                          disabled: data_options.overtimeLimitType !== 1,
                        }">
                          <label class="select_main">
                            <select v-model="data_options.opt_workOvertimeDailyLimit">
                              <option :value="0">0</option>
                              <template v-for="hour in 12" :key="hour">
                                <option :value="hour">{{ hour }}</option>
                              </template>
                            </select>
                            <ShowSvg name="arrow_b" />
                          </label>
                        </div>
                      </template>

                      小時，每月不得超過
                      <div class="select_box" :class="{
                        disabled: data_options.overtimeLimitType !== 1,
                      }">
                        <label class="select_main">
                          <select v-model="data_options.monthTotalHour1">
                            <option value="0">0</option>
                            <template v-for="min in 46" :key="min">
                              <option :value="min">{{ min }}</option>
                            </template>
                          </select>
                          <ShowSvg name="arrow_b" />
                        </label>
                      </div>
                      小時
                    </div>
                  </label>

                  <!-- 2 -->
                  <label class="has_describe">
                    <input type="radio" name="limitType" :value="2" v-model="data_options.overtimeLimitType" />
                    <b></b>
                    <div class="describe_content">
                      每月
                      <div class="select_box" :class="{
                        disabled: data_options.overtimeLimitType !== 2,
                      }">
                        <label class="select_main">
                          <select v-model="data_options.opt_workOvertimeFirstDate">
                            <option value="0" hidden>0</option>
                            <template v-for="day in 28" :key="day">
                              <option :value="day">{{ day }}</option>
                            </template>
                          </select>
                          <ShowSvg name="arrow_b" />
                        </label>
                      </div>
                      日至隔月前一天 ，不得超過
                      <div class="select_box" :class="{
                        disabled: data_options.overtimeLimitType !== 2,
                      }">
                        <label class="select_main">
                          <select v-model="data_options.monthTotalHour2">
                            <option value="0">0</option>
                            <template v-for="day in 46" :key="day">
                              <option :value="day">{{ day }}</option>
                            </template>
                          </select>
                          <ShowSvg name="arrow_b" />
                        </label>
                      </div>
                      小時
                    </div>
                  </label>

                  <!-- 3 -->
                  <label class="has_describe">
                    <input type="radio" name="limitType" :value="3" v-model="data_options.overtimeLimitType" />
                    <b></b>
                    <div class="describe_content">
                      每月不得超過
                      <div class="select_box" :class="{
                        disabled: data_options.overtimeLimitType !== 3,
                      }">
                        <label class="select_main">
                          <select v-model="data_options.monthTotalHour3">
                            <option value="0">0</option>
                            <template v-for="min in 46" :key="min">
                              <option :value="min">{{ min }}</option>
                            </template>
                          </select>
                          <ShowSvg name="arrow_b" />
                        </label>
                      </div>
                      小時，以
                      <div class="select_box" :class="{
                        disabled: data_options.overtimeLimitType !== 3,
                      }">
                        <label class="select_main">
                          <select v-model="data_options.opt_workOvertimeSeasonFirstMonth
                            ">
                            <option :value="1">1-3、4-6、7-9、10-12</option>
                            <option :value="2">2-4、5-7、8-10、11-1</option>
                            <option :value="3">3-5、6-8、9-11、12-2</option>
                          </select>
                          <ShowSvg name="arrow_b" />
                        </label>
                      </div>
                      月為年度週期， 每三個月總時數不得超過
                      <div class="select_box" :class="{
                        disabled: data_options.overtimeLimitType !== 3,
                      }">
                        <label class="select_main">
                          <select v-model="data_options.opt_workOvertimeSeasonlyLimit">
                            <option value="0" hidden>0</option>
                            <template v-for="hour in 138" :key="hour">
                              <option :value="hour">{{ hour }}</option>
                            </template>
                          </select>
                          <ShowSvg name="arrow_b" />
                        </label>
                      </div>
                      小時。
                    </div>
                  </label>
                </div>
              </div>

              <!-- <div class="check_box full">
                  <label class="check_main has_describe">
                    <input
                      type="checkbox"
                      v-model="data_options.overTimePerDayCheck"
                    />
                    <b></b>
                    <div class="describe_content">
                      申請加班時，檢查每日表定工時與加班時數上限為
                      <div
                        class="select_box"
                        :class="{
                          disabled: !data_options.overTimePerDayCheck,
                        }"
                      >
                        <label class="select_main">
                          <select v-model="data_options.overTimePerDay">
                            <option value="0" hidden>0</option>
                            <template v-for="min in 12" :key="min">
                              <option :value="min">{{ min }}</option>
                            </template>
                          </select>
                          <ShowSvg name="arrow_b" />
                        </label>
                      </div>
                      小時
                    </div>
                  </label>
                </div> -->
            </div>

            <div class="reminder full" :class="{
              disabled:
                (!data_options.shiftStart ||
                  !data_options.shiftEnd ||
                  !data_options.breaktimeStart ||
                  !data_options.breaktimeEnd) &&
                data_options.workType !== '02',
            }">
              <ShowSvg name="warn" />
              例假日、國定假日加班單日超過 8 小時後的時數才列入計算
            </div>
          </div>
        </div>

        <!-- 申請加班檢查 -->
        <div class="row_type">
          <div class="row_title">申請加班檢查</div>
          <div class="row_content has_describe">
            <div class="describe_content full">
              檢查每日表定工時與加班時數上限為
              <div class="select_box">
                <label class="select_main">
                  <select v-model="data_options.workhourLimit">
                    <option value="0" hidden>0</option>
                    <template v-for="min in 12" :key="min">
                      <option :value="min">{{ min }}</option>
                    </template>
                  </select>
                  <ShowSvg name="arrow_b" />
                </label>
              </div>
              小時
            </div>
          </div>
        </div>

        <!-- 事先加班限制 -->
        <div class="row_type">
          <div class="row_title">事先加班最小申請單位</div>
          <div class="row_content c3">
            <div class="select_box" :class="{ type_red: errors.workOvertimeLeastHours }">
              <label class="select_main">
                <Field as="select" name="workOvertimeLeastHours" v-model="data_options.workOvertimeLeastHours">
                  <option :value="0.5">0.5 小時</option>
                  <option :value="1">1 小時</option>
                  <option :value="2">2 小時</option>
                </Field>
                <ShowSvg name="arrow_b" />
              </label>
              <span v-show="errors.workOvertimeLeastHours" class="remind_text">{{ errors.workOvertimeLeastHours
                }}</span>
            </div>
          </div>
        </div>

        <!-- 加班給付 -->
        <div class="row_type">
          <div class="row_title">加班給付</div>
          <div class="row_content">
            <div class="radio_box full">
              <!-- 01 -->
              <div v-if="data_options.workType !== '02'" class="radio_main flex_column">
                <template v-for="payMethod in overtimePayMethodDropdown?.infos?.slice(
                  0,
                  -1
                )" :key="payMethod.value">
                  <label>
                    <input type="radio" name="clockWorkOvertimePayMethod" :value="payMethod.value"
                      v-model="data_options.clockWorkOvertimePayMethod" />
                    <b></b>
                    {{ payMethod.text }}
                  </label>
                </template>
              </div>

              <!-- 02 -->
              <div v-else class="radio_main flex_column">
                <template v-for="payMethod in overtimePayMethodDropdown?.infos?.slice(
                  0,
                  1
                )" :key="payMethod.value">
                  <label>
                    <input type="radio" name="clockWorkOvertimePayMethod" :value="payMethod.value"
                      v-model="data_options.clockWorkOvertimePayMethod" />
                    <b></b>
                    {{ payMethod.text }}
                  </label>
                </template>

                <label class="has_describe">
                  <input type="radio" value="04" name="clockWorkOvertimePayMethod"
                    v-model="data_options.clockWorkOvertimePayMethod" />
                  <b></b>
                  <div class="describe_content">
                    每日超過標準工時
                    <div class="select_box" :class="{
                      disabled:
                        data_options.clockWorkOvertimePayMethod !== '04',
                    }">
                      <label class="select_main">
                        <select v-model="data_options.opt_overParttimeHour">
                          <template v-for="hour in 12" :key="hour">
                            <option :value="hour">{{ hour }}</option>
                          </template>
                        </select>
                        <ShowSvg name="arrow_b" />
                      </label>
                    </div>
                    小時的時數，
                    <span> 加班類型依照 </span>
                    <div class="select_box" :class="{
                      disabled:
                        data_options.clockWorkOvertimePayMethod !== '04',
                    }">
                      <label class="select_main">
                        <select v-model="data_options.opt_workovertimeMoneyType">
                          <template v-for="moneyType in overtimeMoneyTypeDropdown?.infos">
                            <option :value="moneyType.value">
                              {{ moneyType.text }}
                            </option>
                          </template>
                        </select>
                        <ShowSvg name="arrow_b" />
                      </label>
                    </div>
                    <span>申請加班</span>
                  </div>
                </label>
              </div>
            </div>
          </div>
        </div>

        <!-- 依外出申請自動新增打卡紀錄 -->
        <div class="row_type">
          <div class="row_title">依外出申請自動新增打卡紀錄</div>
          <div class="row_content">
            <div class="radio_box full">
              <div class="radio_main flex_column">
                <label :class="{
                  disabled: data_options.isFreeClock && actionNow !== 'View',
                }">
                  <input type="radio" name="isGooutAutoCheckClock" :value="true"
                    v-model="data_options.isGooutAutoCheckClock" />
                  <b></b>
                  外出時間遇上下班，職員可勾選免打卡，「是」由系統自動新增打卡紀錄，「否」先行選擇打卡規則，由系統自動新增打卡紀錄
                </label>
                <label>
                  <input type="radio" name="isGooutAutoCheckClock" :value="false"
                    v-model="data_options.isGooutAutoCheckClock" />
                  <b></b>
                  不開放
                </label>
              </div>
            </div>
          </div>
        </div>

        <!-- 打卡過早/過晚需提示 -->
        <div class="row_type" v-if="data_options.workType !== '02'">
          <div class="row_title">打卡過早/過晚需提示</div>
          <div class="row_content">
            <div class="mix_box flex_column">
              <div class="check_box full">
                <label class="check_main">
                  <input type="checkbox" v-model="data_options.isFormatEarlyLateAlert" />
                  <b></b>
                  填寫原因僅能從公司提供的選項中選取
                  <RouterLink v-if="routeLimit_Option?.isRead" :to="{ name: 'OptionList' }" class="c_main linkuse">
                    選項管理
                  </RouterLink>
                </label>
              </div>

              <div class="check_box full">
                <label class="check_main">
                  <input type="checkbox" v-model="data_options.isEarlyLateClockFixed" />
                  <b></b>
                  打卡過早過晚，是否需要校正打卡時間
                </label>
              </div>

              <p class="option_title">上班打卡</p>
              <div class="check_box">
                <label class="check_main has_describe">
                  <input type="checkbox" v-model="data_options.earlyAlert" />
                  <b></b>
                  <div class="describe_content">
                    上班開始前
                    <div class="select_box" :class="{
                      disabled: !data_options.earlyAlert,
                    }">
                      <label class="select_main">
                        <select v-model="data_options.opt_earlyClock">
                          <!-- <option :value="null">0</option> -->
                          <template v-for="min in mins_exclude0" :key="min">
                            <option :value="min">{{ min }}</option>
                          </template>
                        </select>
                        <ShowSvg name="arrow_b" />
                      </label>
                    </div>
                    分鐘以上
                    <span> 或非上班時間內打上班卡， </span>
                    <span>需提示填寫原因或申請加班</span>
                  </div>
                </label>
              </div>

              <p class="option_title">下班打卡</p>
              <div class="check_box">
                <label class="check_main has_describe">
                  <input type="checkbox" v-model="data_options.lateAlert" />
                  <b></b>
                  <div class="describe_content">
                    下班開始後
                    <div class="select_box" :class="{
                      disabled: !data_options.lateAlert,
                    }">
                      <label class="select_main">
                        <select v-model="data_options.opt_lateClock">
                          <!-- <option :value="null">0</option> -->
                          <template v-for="min in mins_exclude0" :key="min">
                            <option :value="min">{{ min }}</option>
                          </template>
                        </select>
                        <ShowSvg name="arrow_b" />
                      </label>
                    </div>
                    分鐘以上
                    <span> 或非下班時間內打下班卡， </span>
                    <span>需提示填寫原因或申請加班</span>
                  </div>
                </label>
              </div>
            </div>
          </div>
        </div>

        <!-- 遲到扣薪設定 -->
        <div class="row_type" v-if="data_options.workType !== '02'">
          <div class="row_title">遲到扣薪設定</div>
          <div class="row_content">
            <div class="radio_box full">
              <div class="radio_main flex_column">
                <label>
                  <input type="radio" :value="false" name="isLatePenalty" v-model="data_options.isLatePenalty" />
                  <b></b>
                  一律請假申請
                </label>
                <label>
                  <input type="radio" :value="true" name="isLatePenalty" v-model="data_options.isLatePenalty" />
                  <b></b>
                  時薪 ÷ 60 分鐘 × 當月實際遲到分鐘
                </label>
              </div>
            </div>
          </div>
        </div>

        <!-- 補卡限制 -->
        <div class="row_type">
          <div class="row_title d_rwd_none">補卡限制</div>
          <div class="row_content">
            <div class="radio_box full">
              <div class="radio_main flex_column">
                <p class="option_title">員工補卡申請時間限制</p>
                <label>
                  <input type="radio" :value="false" name="dayLimitType"
                    v-model="data_options.clockAmendTimeLimitType" />
                  <b></b>
                  系統預設（30天內完成補卡）
                </label>

                <label class="has_describe">
                  <input type="radio" :value="true" name="dayLimitType"
                    v-model="data_options.clockAmendTimeLimitType" />
                  <b></b>
                  <div class="describe_content">
                    缺卡
                    <div class="select_box" :class="{
                      disabled: !data_options.clockAmendTimeLimitType,
                    }">
                      <label class="select_main">
                        <select v-model="data_options.opt_clockAmendTimeLimit">
                          <option value="0" hidden>0</option>
                          <template v-for="day in 31" :key="day">
                            <option :value="day">{{ day }}</option>
                          </template>
                        </select>
                        <ShowSvg name="arrow_b" />
                      </label>
                    </div>
                    天內完成補卡
                  </div>
                </label>

                <p class="option_title">員工補卡次數限制</p>
                <label>
                  <input type="radio" :value="false" name="timesLimitType"
                    v-model="data_options.clockAmendCountLimitType" />
                  <b></b>
                  無限制
                </label>

                <label class="has_describe">
                  <input type="radio" :value="true" name="timesLimitType"
                    v-model="data_options.clockAmendCountLimitType" />
                  <b></b>
                  <div class="describe_content">
                    每月不得超過
                    <div class="select_box" :class="{
                      disabled: !data_options.clockAmendCountLimitType,
                    }">
                      <label class="select_main">
                        <select v-model="data_options.opt_clockAmendCountLimit">
                          <option value="0" hidden>0</option>
                          <template v-for="day in 28" :key="day">
                            <option :value="day">{{ day }}</option>
                          </template>
                        </select>
                        <ShowSvg name="arrow_b" />
                      </label>
                    </div>
                    次
                  </div>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Form>
</template>

<style lang="scss" scoped></style>
