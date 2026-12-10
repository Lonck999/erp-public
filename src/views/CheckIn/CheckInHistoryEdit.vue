<script setup>
import ShowSvg from "@/components/ShowSvg.vue";
import UserInformation from "@/components/UserInformation.vue";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreCheckIn } from "@/store/checkIn";
import { storeToRefs } from "pinia";
import { onMounted, ref, watch, watchEffect } from "vue";
import { computed } from "@vue/reactivity";
import { useRoute, useRouter } from "vue-router";
import { routeInfo } from "@/assets/js/common";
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
  mins,
  themeOverrides,
} from "@/assets/js/naiveTimePicker";

// out title
defineProps({
  title: String,
});

// 按鈕權限
const routeLimit_Option = computed(() =>
  routeInfo.value.find((item) => item.menuName === "OptionList")
);

// route
const route = useRoute();
const router = useRouter();
const currentCompanyId = Number(route.params.companyId);

// store clocktime
const store = useStoreCheckIn();
const { param, getterClockTime } = storeToRefs(store);
const { postClocktimeAsync } = store;

// store dropdown
const commonStore = useStoreDropdowns();
const { getResultDropdownCompany: companyDropdown } = storeToRefs(commonStore);
const { actionGetDropdownCompanyAsync: getCompanyDropdown } = commonStore;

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

// 時間要轉換成 milliseconds
// https://api.example.com/

/**
 * * 12/02: 尚未有API，input 格式統一 資料類型
 * # radio: null,
 * # time: "",
 * # check: [],
 * # mix_type: {status:  選擇項目, content:""}
 *  */
const data_clockTime = ref({
  companyId: null,
  shiftName: "",
  date_realUse: "",
  shiftType: null,
  time_shiftStart: null,
  time_shiftEnd: null,
  flexible: {
    status: false,
    early_min: 10,
    later_min: 10,
  },
  time_breakStart: null,
  time_breakEnd: null,
  workTotalTime: 0,
  actualBreakTime: {
    status: false,
    breakTimeHours: 1,
  },
  actualWorkHourCount: {
    actualWorkHourCountType: 1,
    lessMins: 30,
    moreMins: 30,
    countHour: 0.5,
  },
  checkinOrNot: false,
  checkinEquipment: [],
  time_overtimeStart: null,
  overtimeLimit: {
    limitType: 1,
    dayTotalHour: 4,
    monthTotalHour: 46,
    dateInMonth: 15,
    quarterStandard: 1,
    quarterTotalHour: 138,
    overTimePerDayCheck: false,
    overTimePerDay: 12,
  },
  overtimeUnit: null,
  overtimePay: 1,
  overtimePayForUnstable: {
    status: false,
    hour: 1,
    overtimeExchangeType: 1,
  },
  goOutAutoCheckin: 1,
  checkinHint: {
    optionFixed: false,
    checkinHintType: 1,
    checkinMins: 10,
    checkoutMins: 30,
  },
  lateTax: {
    lateTaxType: 1,
    hourTax: 200,
    minTax: 5,
    minTaxAfter15: 10,
  },
  compensateLimit: {
    dayLimit: {
      dayLimitType: 1,
      days: 3,
    },
    timesLimit: {
      timesLimitType: 1,
      times: 3,
    },
  },
  reason: "",
  // 1669338000000 -> 9:00
  // 1669348800000 -> 12:00
  // 1669352400000 -> 13:00
  // 1669370400000 -> 18:00
  // 1669374000000 -> 19:00
});

// vee-validate name 請設定 clocktimeEdit 一樣
// 這是 Edit 版本
// shiftStart: Yup.mixed().test("t1", "此為必填欄位", (value) => {
//   return clocktimeEdit.value.shiftStart;
// }),

const schema = computed(() => {
  if (
    data_clockTime.value.shiftType === 1 ||
    data_clockTime.value.shiftType === 2
  ) {
    return Yup.object().shape({
      companyId: Yup.string().nullable().required("此為必填欄位"),
      shiftName: Yup.string().required("此為必填欄位"),
      date_realUse: Yup.string().required("此為必填欄位"),
      shiftType: Yup.mixed().test(
        "dropdown_required",
        "此為必填欄位",
        (value) => value
      ),
      time_shiftStart: Yup.string().required("此為必填欄位"),
      time_shiftEnd: Yup.string().nullable().required("此為必填欄位"),
      time_breakStart: Yup.string().nullable().required("此為必填欄位"),
      time_breakEnd: Yup.string().nullable().required("此為必填欄位"),
      checkinEquipment: Yup.mixed().test(
        "checkbox_test",
        "此為必填欄位",
        (value) => {
          if (value && value.length) {
            return true;
          }
        }
      ),
      time_overtimeStart: Yup.string().nullable().required("此為必填欄位"),
      overtimeUnit: Yup.string().nullable().required("此為必填欄位"),

      // breakStart: Yup.string().required("此為必填欄位"),
      // breakEnd: Yup.string().nullable().required("此為必填欄位"),
      // flexible: Yup.string()
      //   .required("此為必填欄位")
      //   .nullable()
      //   .test("vee_test", "請輸入正整數", (value) => {
      //     return Number(value) >= 0 && Number.isInteger(Number(value));
      //   }),
      // lastClocktime: Yup.string().nullable().required("此為必填欄位"),
      // workOvertime: Yup.string().nullable().required("此為必填欄位"),
      // clockType: Yup.mixed().test(
      //   "clockType required",
      //   "此為必填欄位",
      //   (value) => value?.length !== 0
      // ),
    });
  } else {
    return Yup.object().shape({
      companyId: Yup.string().nullable().required("此為必填欄位"),
      shiftName: Yup.string().required("此為必填欄位"),
      date_realUse: Yup.string().required("此為必填欄位"),
      shiftType: Yup.mixed().test(
        "dropdown_required",
        "此為必填欄位",
        (value) => value
      ),
      checkinEquipment: Yup.mixed().test(
        "checkbox_test",
        "此為必填欄位",
        (value) => {
          if (value && value.length) {
            return true;
          }
        }
      ),
      overtimeUnit: Yup.string().nullable().required("此為必填欄位"),
    });
  }
});

const format = (date) => {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  return `${year}/${month}/${day}`;
};

// 時間 小時 vs 分鐘
const breakStartHour = computed(
  () => data_clockTime.value.time_breakStart?.split(":")[0]
);
const breakStartMin = computed(
  () => data_clockTime.value.time_breakStart?.split(":")[1]
);
const breakEndHour = computed(
  () => data_clockTime.value.time_breakEnd?.split(":")[0]
);
const breakEndMin = computed(
  () => data_clockTime.value.time_breakEnd?.split(":")[1]
);
const shiftStartHour = computed(
  () => data_clockTime.value.time_shiftStart?.split(":")[0]
);
const shiftStartMin = computed(
  () => data_clockTime.value.time_shiftStart?.split(":")[1]
);
const shiftEndHour = computed(
  () => data_clockTime.value.time_shiftEnd?.split(":")[0]
);
const shiftEndMin = computed(
  () => data_clockTime.value.time_shiftEnd?.split(":")[1]
);

watchEffect(() => {});

//------------------------------------------------
const shiftStartHourDisabled = (hour) => {
  if (data_clockTime.value.time_shiftEnd) return hour > shiftEndHour.value;
};
const shiftStartMinDisabled = (min, selectedHour) => {
  if (selectedHour === Number(shiftEndHour.value))
    return min >= shiftEndMin.value;
};

const shiftEndHourDisabled = (hour) => {
  if (data_clockTime.value.time_shiftStart) return hour < shiftStartHour.value;
};
const shiftEndMinDisabled = (min, selectedHour) => {
  if (selectedHour === Number(shiftStartHour.value))
    return min <= shiftStartMin.value;
};

const breakStartHourDisabled = (hour) => {
  if (data_clockTime.value.time_breakEnd) return hour > breakEndHour.value;
};
const breakStartMinDisabled = (min, selectedHour) => {
  if (selectedHour === Number(breakEndHour.value))
    return min >= breakEndMin.value;
};

const breakEndHourDisabled = (hour) => {
  if (data_clockTime.value.time_breakStart) return hour < breakStartHour.value;
};
const breakEndMinDisabled = (min, selectedHour) => {
  if (selectedHour === Number(breakStartHour.value))
    return min <= breakStartMin.value;
};

// ------------------------------------------------

const finalClocktime = ref({});
const formSubmit = async (value) => {

  // finalClocktime.value.shiftStart = clocktimeEdit.value.dayWork[0];
  // finalClocktime.value.breaktimeStart = clocktimeEdit.value.breakTime[0];
  // finalClocktime.value.breaktimeEnd = clocktimeEdit.value.noonWork[0];
  // finalClocktime.value.shiftEnd = clocktimeEdit.value.noonWork[1];
  // finalClocktime.value.lastClocktime = clocktimeEdit.value.lastClocktime;
  // finalClocktime.value.workOvertime = clocktimeEdit.value.workOvertime;

  // Object.keys(clocktimeEdit.value).forEach((key) => {
  //   if (key === "dayWork" || key === "breakTime" || key === "noonWork") return;

  //   if (key === "clockType") {
  //     finalClocktime.value[key] = clocktimeEdit.value[key].join();
  //     return;
  //   }

  //   if (
  //     key === "breaktimeEnd" ||
  //     key === "breaktimeStart" ||
  //     key === "lastClocktime" ||
  //     key === "shiftEnd" ||
  //     key === "shiftStart" ||
  //     key === "workOvertime"
  //   ) {
  //     finalClocktime.value[key] = `${finalClocktime.value[key].hours
  //       .toString()
  //       .padStart(2, 0)}:${finalClocktime.value[key].minutes
  //       .toString()
  //       .padStart(2, 0)}`;
  //     return;
  //   }

  //   finalClocktime.value[key] = clocktimeEdit.value[key];
  // });


  // await postClocktimeAsync(finalClocktime.value);
  // router.push({ name: "CheckInList" });

  
};

const onInvalidSubmit = ({ values, errors, results }) => {
  

  if (Object.keys(errors).includes("shiftName" || "companyId")) {
    scrollTo(0);
    return;
  } else {
    scrollTo(200);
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

// -------------------------------------------------------------------------------------

// 工時 computed
const dayTime = computed(() => {
  const startHr = clocktimeEdit.value.dayWork?.[0]?.hours;
  const startMin = clocktimeEdit.value.dayWork?.[0]?.minutes;
  const endHr = clocktimeEdit.value.dayWork?.[1]?.hours;
  const endMin = clocktimeEdit.value.dayWork?.[1]?.minutes;

  // const middle = raw.toString().split(".");
  // if (middle.length === 1) {
  //   return raw.toString() + ".00";
  // }

  // if (middle.length > 1) {
  //   if (middle[1].length < 2) {
  //     return raw.toString() + "0";
  //   }
  //   return raw;
  // }

  // return raw;
  return hourCal(startHr, startMin, endHr, endMin);
});

const breakTime = computed(() => {
  const startHr = clocktimeEdit.value.breakTime?.[0]?.hours;
  const startMin = clocktimeEdit.value.breakTime?.[0]?.minutes;
  const endHr = clocktimeEdit.value.breakTime?.[1]?.hours;
  const endMin = clocktimeEdit.value.breakTime?.[1]?.minutes;

  return hourCal(startHr, startMin, endHr, endMin);
});

const noonTime = computed(() => {
  const startHr = clocktimeEdit.value.noonWork?.[0]?.hours;
  const startMin = clocktimeEdit.value.noonWork?.[0]?.minutes;
  const endHr = clocktimeEdit.value.noonWork?.[1]?.hours;
  const endMin = clocktimeEdit.value.noonWork?.[1]?.minutes;

  return hourCal(startHr, startMin, endHr, endMin);
});

onMounted(async () => {
  store.$reset()
  commonStore.$reset()
  await getCompanyDropdown();
});

const dayTimeChange = (data) => (clocktimeEdit.value.breakTime[0] = data[1]);

const breakTimeChange = (data) => {
  clocktimeEdit.value.dayWork[1] = data[0];
  clocktimeEdit.value.noonWork[0] = data[1];
};
const noonTimeChange = (data) => (clocktimeEdit.value.breakTime[1] = data[0]);

// 資料格式轉換
function dataTransFirst(source, result) {
  Object.keys(source).forEach((key) => {
    const target = source[key];

    if (key === "clockType") {
      result[key] = source[key].split(",");
      return;
    }

    if (typeof target === "string" && target.includes(":")) {
      const trans = target.split(":");

      result[key] = {
        hours: Number(trans[0]),
        minutes: Number(trans[1]),
      };
      return;
    }

    result[key] = source[key];
  });

  result.dayWork = [result.shiftStart, result.breaktimeStart];
  result.breakTime = [result.breaktimeStart, result.breaktimeEnd];
  result.noonWork = [result.breaktimeEnd, result.shiftEnd];
}

function submitTrans(source, result) {
  result.companyId = currentCompanyId;
  source.shiftStart = source.dayWork[0];
  source.breaktimeStart = source.breakTime[0];
  source.breaktimeEnd = source.noonWork[0];
  source.shiftEnd = source.noonWork[1];

  Object.keys(source).forEach((key) => {
    if (
      key === "breaktimeEnd" ||
      key === "breaktimeStart" ||
      key === "lastClocktime" ||
      key === "shiftEnd" ||
      key === "shiftStart" ||
      key === "workOvertime"
    ) {
      result[key] = `${source[key].hours.toString().padStart(2, 0)}:${source[
        key
      ].minutes
        .toString()
        .padStart(2, 0)}`;
      return;
    }

    if (key === "clockType") {
      result[key] = source[key].join();
      return;
    }

    if (key === "flexibleMinute") {
      // result[key] = Number(vee_value.value);
      return;
    }

    result[key] = source[key];
  });
}

//工時計算
function hourCal(startHr, startMin, endHr, endMin) {
  const start = startHr * 60 + startMin;
  const end = endHr * 60 + endMin;
  const raw = Math.round(((end - start) / 60) * 100) / 100;
  return !!raw ? raw : "0";
}
</script>

<template>
  <div class="content_box">
    <UserInformation />

    <p class="out_title">{{ title }}</p>
    <Form
      id="checkIn_form"
      name="checkIn_form"
      @submit="formSubmit"
      @invalid-submit="onInvalidSubmit"
      @keydown.enter.prevent=""
      :validation-schema="schema"
      v-slot="{ errors }"
    >
      <div class="content_main">
        <div class="label_form">
          <!-- 公司名稱 -->
          <div class="row_type">
            <div class="row_title">公司名稱</div>
            <div class="row_content c2">
              <div class="select_box" :class="{ type_red: errors.companyId }">
                <label class="select_main">
                  <Field
                    as="select"
                    name="companyId"
                    required
                    v-model.number="data_clockTime.companyId"
                  >
                    <template
                      v-for="company in companyDropdown?.infos"
                      :key="company.value"
                    >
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
            <div class="row_title">規則名稱</div>
            <div class="row_content c2">
              <div class="text_box" :class="{ type_red: errors.shiftName }">
                <label class="text_main">
                  <Field
                    name="shiftName"
                    required
                    type="text"
                    v-model="data_clockTime.clocktimeName"
                  >
                  </Field>
                  <b class="title">規則名稱</b>
                </label>
                <span v-show="errors.shiftName" class="remind_text">{{
                  errors.shiftName
                }}</span>
              </div>
            </div>
          </div>

          <!-- 生效日期 -->
          <div class="row_type">
            <div class="row_title">生效日期</div>
            <div class="row_content c2">
              <div
                class="text_box date"
                :class="{ type_red: errors.date_realUse }"
              >
                <label class="text_main has_date">
                  <Field type="date" v-slot="{ field }" name="date_realUse">
                    <Datepicker
                      v-model="data_clockTime.date_realUse"
                      v-bind="field"
                      class="date_picker_fit"
                      :class="{ haveVal: data_clockTime.date_realUse }"
                      :enableTimePicker="false"
                      :format="format"
                      autoApply
                      hideOffsetDates
                      week-start="0"
                      locale="zh-TW"
                      nowButtonLabel="TODAY"
                      showNowButton
                    >
                      <!-- @update:model-value="overtimeDateChange" -->
                      <template #input-icon>
                        <ShowSvg name="date2" />
                      </template>
                    </Datepicker>
                  </Field>

                  <b
                    class="title"
                    :class="{ focus: data_clockTime.date_realUse }"
                    >生效日期</b
                  >
                </label>
                <span v-show="errors.date_realUse" class="remind_text">{{
                  errors.date_realUse
                }}</span>
              </div>
            </div>
          </div>

          <!-- 上班類型 -->
          <div class="row_type">
            <div class="row_title">上班類型</div>
            <div class="row_content c2">
              <div class="select_box" :class="{ type_red: errors.shiftType }">
                <label class="select_main">
                  <Field
                    as="select"
                    name="shiftType"
                    required
                    v-model.number="data_clockTime.shiftType"
                  >
                    <option value="" hidden></option>
                    <option value="1">固定時間上下班</option>
                    <option value="2">固定時間工時制</option>
                    <option value="3">非固定時間工時制</option>
                  </Field>
                  <b class="title">上班類型</b>
                  <ShowSvg name="arrow_b" />
                </label>
                <span v-show="errors.shiftType" class="remind_text">{{
                  errors.shiftType
                }}</span>
              </div>
            </div>
          </div>

          <!-- 上班時間 -->
          <div
            class="row_type"
            v-show="
              data_clockTime.shiftType === 1 || data_clockTime.shiftType === 2
            "
          >
            <div class="row_title">上班時間</div>
            <div class="row_content c2">
              <div
                class="text_box"
                :class="{ type_red: errors.time_shiftStart }"
              >
                <label class="text_main">
                  <NConfigProvider :theme-overrides="themeOverrides">
                    <Field
                      type="time"
                      name="time_shiftStart"
                      v-slot="{ field }"
                    >
                      <NTimePicker
                        v-model:formatted-value="data_clockTime.time_shiftStart"
                        value-format="HH:mm"
                        format="HH:mm"
                        placeholder=""
                        :actions="[null]"
                        :minutes="mins"
                        @blur="blur"
                        @focus="focusStatus"
                        v-bind="field"
                        :is-hour-disabled="shiftStartHourDisabled"
                        :is-minute-disabled="shiftStartMinDisabled"
                        :input-readonly="true"
                      >
                        <!-- @update:value="overtimeHoursChange($event)" -->
                        <template #icon>
                          <ShowSvg name="clock-wide" />
                        </template>
                      </NTimePicker>
                    </Field>
                  </NConfigProvider>

                  <span v-show="errors.time_shiftStart" class="remind_text">{{
                    errors.time_shiftStart
                  }}</span>

                  <b
                    class="title"
                    :class="{ focus: data_clockTime.time_shiftStart }"
                    >開始時間</b
                  >
                </label>
              </div>

              <div class="text_box" :class="{ type_red: errors.time_shiftEnd }">
                <label class="text_main">
                  <NConfigProvider :theme-overrides="themeOverrides">
                    <Field type="time" name="time_shiftEnd" v-slot="{ field }">
                      <NTimePicker
                        v-model:formatted-value="data_clockTime.time_shiftEnd"
                        value-format="HH:mm"
                        format="HH:mm"
                        placeholder=""
                        :actions="[null]"
                        :minutes="mins"
                        @blur="blur"
                        @focus="focusStatus"
                        v-bind="field"
                        :is-hour-disabled="shiftEndHourDisabled"
                        :is-minute-disabled="shiftEndMinDisabled"
                        :input-readonly="true"
                      >
                        <!-- @update:value="overtimeHoursChange($event)" -->
                        <template #icon>
                          <ShowSvg name="clock-wide" />
                        </template>
                      </NTimePicker>
                    </Field>
                  </NConfigProvider>

                  <span v-show="errors.time_shiftEnd" class="remind_text">{{
                    errors.time_shiftEnd
                  }}</span>

                  <b
                    class="title"
                    :class="{ focus: data_clockTime.time_shiftEnd }"
                    >結束時間</b
                  >
                </label>
              </div>
            </div>
          </div>

          <!-- 上班彈性時間 -->
          <div
            class="row_type"
            v-if="
              data_clockTime.shiftType === 1 || data_clockTime.shiftType === 2
            "
          >
            <div class="row_title">上班彈性時間</div>
            <div class="row_content">
              <div class="radio_box full">
                <div class="radio_main flex_column">
                  <label>
                    <input
                      type="radio"
                      name="flexible"
                      :value="false"
                      v-model="data_clockTime.flexible.status"
                    />
                    <b></b>
                    無
                  </label>
                  <div class="has_describe">
                    <label class="flex_wrap">
                      <input
                        type="radio"
                        name="flexible"
                        :value="true"
                        v-model="data_clockTime.flexible.status"
                      />
                      <b></b>
                      是
                      <div
                        class="describe_content has_dot"
                        :class="{ disabled: !data_clockTime.flexible.status }"
                      >
                        <div class="d_flex aic flex_wrap">
                          可提前
                          <div class="select_box">
                            <label class="select_main">
                              <select
                                v-model="data_clockTime.flexible.early_min"
                              >
                                <option value="0" hidden>0</option>
                                <template v-for="min in 60" :key="min">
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
                              <select
                                v-model="data_clockTime.flexible.later_min"
                              >
                                <option value="0" hidden>0</option>
                                <template v-for="min in 60" :key="min">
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
          <div
            class="row_type"
            v-show="
              data_clockTime.shiftType === 1 || data_clockTime.shiftType === 2
            "
          >
            <div class="row_title">休息時間</div>
            <div class="row_content c2">
              <div
                class="text_box"
                :class="{ type_red: errors.time_breakStart }"
              >
                <label class="text_main">
                  <NConfigProvider :theme-overrides="themeOverrides">
                    <Field
                      type="time"
                      name="time_breakStart"
                      v-slot="{ field }"
                    >
                      <NTimePicker
                        v-model:formatted-value="data_clockTime.time_breakStart"
                        value-format="HH:mm"
                        format="HH:mm"
                        placeholder=""
                        :actions="[null]"
                        :minutes="mins"
                        @blur="blur"
                        @focus="focusStatus"
                        v-bind="field"
                        :is-hour-disabled="breakStartHourDisabled"
                        :is-minute-disabled="breakStartMinDisabled"
                        :input-readonly="true"
                      >
                        <!-- @update:value="overtimeHoursChange($event)" -->
                        <template #icon>
                          <ShowSvg name="clock-wide" />
                        </template>
                      </NTimePicker>
                    </Field>
                  </NConfigProvider>

                  <span v-show="errors.time_breakStart" class="remind_text">{{
                    errors.time_breakStart
                  }}</span>

                  <b
                    class="title"
                    :class="{ focus: data_clockTime.time_breakStart }"
                    >開始時間</b
                  >
                </label>
              </div>

              <div class="text_box" :class="{ type_red: errors.time_breakEnd }">
                <label class="text_main">
                  <NConfigProvider :theme-overrides="themeOverrides">
                    <Field type="time" name="time_breakEnd" v-slot="{ field }">
                      <NTimePicker
                        v-model:formatted-value="data_clockTime.time_breakEnd"
                        value-format="HH:mm"
                        format="HH:mm"
                        placeholder=""
                        :actions="[null]"
                        :minutes="mins"
                        @blur="blur"
                        @focus="focusStatus"
                        v-bind="field"
                        :is-hour-disabled="breakEndHourDisabled"
                        :is-minute-disabled="breakEndMinDisabled"
                        :input-readonly="true"
                      >
                        <!-- @update:value="overtimeHoursChange($event)" -->
                        <template #icon>
                          <ShowSvg name="clock-wide" />
                        </template>
                      </NTimePicker>
                    </Field>
                  </NConfigProvider>

                  <span v-show="errors.time_breakEnd" class="remind_text">{{
                    errors.time_breakEnd
                  }}</span>

                  <b
                    class="title"
                    :class="{ focus: data_clockTime.time_breakEnd }"
                    >結束時間</b
                  >
                </label>
              </div>
            </div>
          </div>

          <!-- 工時 -->
          <div
            class="row_type"
            v-if="
              data_clockTime.shiftType === 1 || data_clockTime.shiftType === 2
            "
          >
            <div class="row_title">工時</div>
            <div class="row_content">
              <div class="inline_title_box full">
                <p class="inline_title">{{ data_clockTime.workTotalTime }}</p>
              </div>
              <div
                class="reminder full"
                v-if="data_clockTime.workTotalTime > 12"
              >
                <ShowSvg name="warn" />
                高於勞基法基本工時標準
              </div>
              <div
                class="reminder full"
                v-if="data_clockTime.workTotalTime < 4"
              >
                <ShowSvg name="warn" />
                低於勞基法基本工時標準
              </div>
            </div>
          </div>

          <!-- 實際工時須扣除時間 -->
          <div class="row_type">
            <div class="row_title">實際工時須扣除時間</div>
            <div class="row_content">
              <div class="radio_box full">
                <div class="radio_main flex_column">
                  <label>
                    <input
                      type="radio"
                      name="actualBreakTime"
                      v-model="data_clockTime.actualBreakTime.status"
                      :value="false"
                    />
                    <b></b>
                    否
                  </label>
                  <label class="has_describe">
                    <input
                      type="radio"
                      name="actualBreakTime"
                      v-model="data_clockTime.actualBreakTime.status"
                      :value="true"
                    />
                    <b></b>
                    <div class="describe_content">
                      是，須扣
                      <label
                        class="number_main"
                        :class="{
                          disabled: !data_clockTime.actualBreakTime.status,
                        }"
                      >
                        <input
                          type="number"
                          v-model.number="
                            data_clockTime.actualBreakTime.breakTimeHours
                          "
                          @keypress="numberOnly($event, 3)"
                        />
                      </label>
                      小時
                    </div>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <!-- 實際工時計算 -->
          <div class="row_type">
            <div class="row_title">實際工時計算</div>
            <div class="row_content">
              <div class="radio_box full">
                <div class="radio_main flex_column">
                  <label>
                    <input
                      type="radio"
                      :value="1"
                      name="actualWorkHourCountType"
                      v-model="
                        data_clockTime.actualWorkHourCount
                          .actualWorkHourCountType
                      "
                    />
                    <b></b>
                    依每日實際總工時加總計之
                  </label>
                  <label class="has_describe">
                    <input
                      type="radio"
                      name="limitType"
                      :value="2"
                      v-model="
                        data_clockTime.actualWorkHourCount
                          .actualWorkHourCountType
                      "
                    />
                    <b></b>
                    <div class="describe_content">
                      每日實際工時不滿一小時的部份，每滿
                      <div
                        class="select_box"
                        :class="{
                          disabled:
                            data_clockTime.actualWorkHourCount
                              .actualWorkHourCountType !== 2,
                        }"
                      >
                        <label class="select_main">
                          <select
                            v-model="
                              data_clockTime.actualWorkHourCount.lessMins
                            "
                          >
                            <option value="0" hidden>0</option>
                            <template v-for="min in 60" :key="min">
                              <option :value="min">{{ min }}</option>
                            </template>
                          </select>
                          <ShowSvg name="arrow_b" />
                        </label>
                      </div>
                      分鐘以
                      <div
                        class="select_box"
                        :class="{
                          disabled:
                            data_clockTime.actualWorkHourCount
                              .actualWorkHourCountType !== 2,
                        }"
                      >
                        <label class="select_main">
                          <select
                            v-model="
                              data_clockTime.actualWorkHourCount.countHour
                            "
                          >
                            <option value="0.5">0.5</option>
                            <option value="1">1</option>

                            <!-- <template v-for="min in 60" :key="min">
                              <option :value="min">{{ min }}</option>
                            </template> -->
                          </select>
                          <ShowSvg name="arrow_b" />
                        </label>
                      </div>

                      小時計之
                    </div>
                  </label>
                  <label class="has_describe">
                    <input
                      type="radio"
                      name="limitType"
                      :value="3"
                      v-model="
                        data_clockTime.actualWorkHourCount
                          .actualWorkHourCountType
                      "
                    />
                    <b></b>
                    <div class="describe_content">
                      每日實際工時不滿一小時的部份，大於等於
                      <div
                        class="select_box"
                        :class="{
                          disabled:
                            data_clockTime.actualWorkHourCount
                              .actualWorkHourCountType !== 3,
                        }"
                      >
                        <label class="select_main">
                          <select
                            v-model="
                              data_clockTime.actualWorkHourCount.moreMins
                            "
                          >
                            <template v-for="min in 60" :key="min">
                              <option :value="min">{{ min }}</option>
                            </template>
                          </select>
                          <ShowSvg name="arrow_b" />
                        </label>
                      </div>
                      分鐘以
                      <div
                        class="select_box"
                        :class="{
                          disabled:
                            data_clockTime.actualWorkHourCount
                              .actualWorkHourCountType !== 3,
                        }"
                      >
                        <label class="select_main">
                          <select
                            v-model="
                              data_clockTime.actualWorkHourCount.countHour
                            "
                          >
                            <option value="0.5">0.5</option>
                            <option value="1">1</option>

                            <!-- <template v-for="min in 60" :key="min">
                              <option :value="min">{{ min }}</option>
                            </template> -->
                          </select>
                          <ShowSvg name="arrow_b" />
                        </label>
                      </div>

                      小時計之
                    </div>
                  </label>

                  <label class="has_describe">
                    <input
                      type="radio"
                      name="limitType"
                      :value="4"
                      v-model="
                        data_clockTime.actualWorkHourCount
                          .actualWorkHourCountType
                      "
                    />
                    <b></b>
                    <div class="describe_content">
                      每月
                      <div
                        class="select_box"
                        :class="{
                          disabled:
                            data_clockTime.actualWorkHourCount
                              .actualWorkHourCountType !== 4,
                        }"
                      >
                        <label class="select_main">
                          <select
                            v-model="data_clockTime.overtimeLimit.dateInMonth"
                          >
                            <option value="0" hidden>0</option>
                            <template v-for="day in 31" :key="day">
                              <option :value="day">{{ day }}</option>
                            </template>
                          </select>
                          <ShowSvg name="arrow_b" />
                        </label>
                      </div>
                      日至隔月前一天 ，不得超過
                      <div
                        class="select_box"
                        :class="{
                          disabled:
                            data_clockTime.actualWorkHourCount
                              .actualWorkHourCountType !== 4,
                        }"
                      >
                        <label class="select_main">
                          <select
                            v-model="
                              data_clockTime.overtimeLimit.monthTotalHour
                            "
                          >
                            <option value="0" hidden>0</option>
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
                  <label class="has_describe">
                    <input
                      type="radio"
                      name="limitType"
                      :value="5"
                      v-model="data_clockTime.overtimeLimit.limitType"
                    />
                    <b></b>
                    <div class="describe_content">
                      每月不得超過
                      <div
                        class="select_box"
                        :class="{
                          disabled:
                            data_clockTime.overtimeLimit.limitType !== 5,
                        }"
                      >
                        <label class="select_main">
                          <select
                            v-model="
                              data_clockTime.overtimeLimit.monthTotalHour
                            "
                          >
                            <option value="0" hidden>0</option>
                            <template v-for="min in 46" :key="min">
                              <option :value="min">{{ min }}</option>
                            </template>
                          </select>
                          <ShowSvg name="arrow_b" />
                        </label>
                      </div>
                      小時，以
                      <div
                        class="select_box"
                        :class="{
                          disabled:
                            data_clockTime.overtimeLimit.limitType !== 5,
                        }"
                      >
                        <label class="select_main">
                          <select
                            v-model="
                              data_clockTime.overtimeLimit.quarterStandard
                            "
                          >
                            <option :value="1">1-3、4-6、7-9、10-12</option>
                            <option :value="2">2-4、5-7、8-10、11-1</option>
                            <option :value="3">3-5、6-8、9-11、12-2</option>
                          </select>
                          <ShowSvg name="arrow_b" />
                        </label>
                      </div>
                      月為年度週期， 每三個月總時數不得超過
                      <div
                        class="select_box"
                        :class="{
                          disabled:
                            data_clockTime.overtimeLimit.limitType !== 6,
                        }"
                      >
                        <label class="select_main">
                          <select
                            v-model="
                              data_clockTime.overtimeLimit.quarterTotalHour
                            "
                          >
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
            </div>
          </div>

          <!-- 打卡 -->
          <div
            class="row_type"
            v-if="
              data_clockTime.shiftType === 1 || data_clockTime.shiftType === 2
            "
          >
            <div class="row_title">打卡</div>
            <div class="row_content">
              <div class="radio_box full">
                <div class="radio_main flex_column">
                  <label>
                    <input
                      type="radio"
                      name="checkinOrNot"
                      :value="false"
                      v-model="data_clockTime.checkinOrNot"
                    />
                    <b></b>
                    需打卡
                  </label>
                  <div class="has_describe">
                    <label class="flex_wrap">
                      <input
                        type="radio"
                        name="flexibleStatus"
                        :value="true"
                        v-model="data_clockTime.flexible.status"
                      />
                      <b></b>
                      免打卡
                      <span>（提醒：適用勞基法之人員應備有出勤紀錄）</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 打卡設備 -->
          <div class="row_type">
            <div class="row_title">打卡設備</div>
            <div class="row_content">
              <div
                class="check_box full"
                :class="{ type_red: errors.checkinEquipment }"
              >
                <label class="check_main">
                  <Field
                    name="checkinEquipment"
                    type="checkbox"
                    v-model="data_clockTime.checkinEquipment"
                    value="GPS"
                  />
                  <b></b>
                  <!-- <span>全選</span> -->
                  <span>線上打卡：GPS </span>
                </label>
                <label class="check_main">
                  <Field
                    name="checkinEquipment"
                    type="checkbox"
                    v-model="data_clockTime.checkinEquipment"
                    value="IP"
                  />
                  <b></b>
                  <!-- <span>全選</span> -->
                  <span>線上打卡：IP 位址</span
                  ><a href="jacascript:;" class="c_main linkuse">IP位址管理</a>
                </label>
                <label class="check_main">
                  <Field
                    name="checkinEquipment"
                    type="checkbox"
                    v-model="data_clockTime.checkinEquipment"
                    value="HardWare"
                  />
                  <b></b>
                  <!-- <span>全選</span> -->
                  <span>使用公司打卡設備，</span>
                  <span>如打卡機、門禁系統</span>
                  <a href="jacascript:;" class="c_main linkuse">匯出CSV檔案</a>
                </label>

                <span v-show="errors.checkinEquipment" class="remind_text">{{
                  errors.checkinEquipment
                }}</span>
              </div>
            </div>
          </div>

          <!-- 加班起算時間 -->
          <div
            class="row_type"
            v-show="
              data_clockTime.shiftType === 1 || data_clockTime.shiftType === 2
            "
          >
            <div class="row_title">加班起算時間</div>
            <div class="row_content c2">
              <div
                class="text_box"
                :class="{ type_red: errors.time_overtimeStart }"
              >
                <label class="text_main">
                  <NConfigProvider :theme-overrides="themeOverrides">
                    <Field
                      type="time"
                      name="time_overtimeStart"
                      v-slot="{ field }"
                    >
                      <NTimePicker
                        v-model:formatted-value="
                          data_clockTime.time_overtimeStart
                        "
                        value-format="HH:mm"
                        format="HH:mm"
                        placeholder=""
                        :actions="[null]"
                        :minutes="mins"
                        @blur="blur"
                        @focus="focusStatus"
                        v-bind="field"
                        :input-readonly="true"
                      >
                        <template #icon>
                          <ShowSvg name="clock-wide" />
                        </template>
                      </NTimePicker>
                    </Field>
                  </NConfigProvider>

                  <span
                    v-show="errors.time_overtimeStart"
                    class="remind_text"
                    >{{ errors.time_overtimeStart }}</span
                  >

                  <b
                    class="title"
                    :class="{ focus: data_clockTime.time_overtimeStart }"
                    >起算時間</b
                  >
                </label>
              </div>
            </div>
          </div>

          <!-- 加班時數限制 -->
          <div class="row_type">
            <div class="row_title">加班時數限制</div>
            <div class="row_content">
              <div class="mix_box flex_column">
                <div class="radio_box full">
                  <div class="radio_main flex_column">
                    <label class="has_describe">
                      <input
                        type="radio"
                        name="limitType"
                        :value="1"
                        v-model="data_clockTime.overtimeLimit.limitType"
                      />
                      <b></b>
                      <div class="describe_content">
                        每日不得超過
                        <div
                          class="select_box"
                          :class="{
                            disabled:
                              data_clockTime.overtimeLimit.limitType !== 1,
                          }"
                        >
                          <label class="select_main">
                            <select
                              v-model="
                                data_clockTime.overtimeLimit.dayTotalHour
                              "
                            >
                              <option value="0" hidden>0</option>
                              <template v-for="hour in 4" :key="hour">
                                <option :value="hour">{{ hour }}</option>
                              </template>
                            </select>
                            <ShowSvg name="arrow_b" />
                          </label>
                        </div>
                        小時，每月不得超過
                        <div
                          class="select_box"
                          :class="{
                            disabled:
                              data_clockTime.overtimeLimit.limitType !== 1,
                          }"
                        >
                          <label class="select_main">
                            <select
                              v-model="
                                data_clockTime.overtimeLimit.monthTotalHour
                              "
                            >
                              <option value="0" hidden>0</option>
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

                    <label class="has_describe">
                      <input
                        type="radio"
                        name="limitType"
                        :value="2"
                        v-model="data_clockTime.overtimeLimit.limitType"
                      />
                      <b></b>
                      <div class="describe_content">
                        每月
                        <div
                          class="select_box"
                          :class="{
                            disabled:
                              data_clockTime.overtimeLimit.limitType !== 2,
                          }"
                        >
                          <label class="select_main">
                            <select
                              v-model="data_clockTime.overtimeLimit.dateInMonth"
                            >
                              <option value="0" hidden>0</option>
                              <template v-for="day in 31" :key="day">
                                <option :value="day">{{ day }}</option>
                              </template>
                            </select>
                            <ShowSvg name="arrow_b" />
                          </label>
                        </div>
                        日至隔月前一天 ，不得超過
                        <div
                          class="select_box"
                          :class="{
                            disabled:
                              data_clockTime.overtimeLimit.limitType !== 2,
                          }"
                        >
                          <label class="select_main">
                            <select
                              v-model="
                                data_clockTime.overtimeLimit.monthTotalHour
                              "
                            >
                              <option value="0" hidden>0</option>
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

                    <label class="has_describe">
                      <input
                        type="radio"
                        name="limitType"
                        :value="3"
                        v-model="data_clockTime.overtimeLimit.limitType"
                      />
                      <b></b>
                      <div class="describe_content">
                        每月不得超過
                        <div
                          class="select_box"
                          :class="{
                            disabled:
                              data_clockTime.overtimeLimit.limitType !== 3,
                          }"
                        >
                          <label class="select_main">
                            <select
                              v-model="
                                data_clockTime.overtimeLimit.monthTotalHour
                              "
                            >
                              <option value="0" hidden>0</option>
                              <template v-for="min in 46" :key="min">
                                <option :value="min">{{ min }}</option>
                              </template>
                            </select>
                            <ShowSvg name="arrow_b" />
                          </label>
                        </div>
                        小時，以
                        <div
                          class="select_box"
                          :class="{
                            disabled:
                              data_clockTime.overtimeLimit.limitType !== 3,
                          }"
                        >
                          <label class="select_main">
                            <select
                              v-model="
                                data_clockTime.overtimeLimit.quarterStandard
                              "
                            >
                              <option :value="1">1-3、4-6、7-9、10-12</option>
                              <option :value="2">2-4、5-7、8-10、11-1</option>
                              <option :value="3">3-5、6-8、9-11、12-2</option>
                            </select>
                            <ShowSvg name="arrow_b" />
                          </label>
                        </div>
                        月為年度週期， 每三個月總時數不得超過
                        <div
                          class="select_box"
                          :class="{
                            disabled:
                              data_clockTime.overtimeLimit.limitType !== 3,
                          }"
                        >
                          <label class="select_main">
                            <select
                              v-model="
                                data_clockTime.overtimeLimit.quarterTotalHour
                              "
                            >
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

                <div class="check_box full">
                  <label class="check_main has_describe">
                    <input
                      type="checkbox"
                      v-model="data_clockTime.overtimeLimit.overTimePerDayCheck"
                    />
                    <b></b>
                    <div class="describe_content">
                      申請加班時，檢查每日表定工時與加班時數上限為
                      <div
                        class="select_box"
                        :class="{
                          disabled:
                            !data_clockTime.overtimeLimit.overTimePerDayCheck,
                        }"
                      >
                        <label class="select_main">
                          <select
                            v-model="
                              data_clockTime.overtimeLimit.overTimePerDay
                            "
                          >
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
                </div>
              </div>

              <div class="reminder full">
                <ShowSvg name="warn" />
                例假日、國定假日加班單日超過 8 小時後的時數才列入計算
              </div>
            </div>
          </div>

          <!-- 事先加班限制 -->
          <div class="row_type">
            <div class="row_title">事先加班最小申請單位</div>
            <div class="row_content c3">
              <div
                class="select_box"
                :class="{ type_red: errors.overtimeUnit }"
              >
                <label class="select_main">
                  <Field
                    as="select"
                    name="overtimeUnit"
                    v-model="data_clockTime.overtimeUnit"
                  >
                    <option :value="1">0.5 小時</option>
                    <option :value="2">1 小時</option>
                    <option :value="3">2 小時</option>
                  </Field>
                  <ShowSvg name="arrow_b" />
                </label>
                <span v-show="errors.overtimeUnit" class="remind_text">{{
                  errors.overtimeUnit
                }}</span>
              </div>
            </div>
          </div>

          <!-- 加班給付 -->
          <div class="row_type">
            <div class="row_title">加班給付</div>
            <div class="row_content">
              <div class="radio_box full">
                <div
                  v-if="
                    data_clockTime.shiftType === 1 ||
                    data_clockTime.shiftType === 2
                  "
                  class="radio_main flex_column"
                >
                  <label>
                    <input
                      type="radio"
                      name="overtimePay"
                      :value="1"
                      v-model="data_clockTime.overtimePay"
                    />
                    <b></b>
                    換補休/調休
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="overtimePay"
                      :value="2"
                      v-model="data_clockTime.overtimePay"
                    />
                    <b></b>
                    換加班費
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="overtimePay"
                      :value="3"
                      v-model="data_clockTime.overtimePay"
                    />
                    <b></b>
                    同時給予補休/調休及加班費
                  </label>
                </div>
                <div v-else class="radio_main flex_column">
                  <label>
                    <input
                      type="radio"
                      name="overtimePayForUnstable"
                      :value="false"
                      v-model="data_clockTime.overtimePayForUnstable.status"
                    />
                    <b></b>
                    換補休/調休
                  </label>

                  <label class="has_describe">
                    <input
                      type="radio"
                      :value="true"
                      name="overtimePayForUnstable"
                      v-model="data_clockTime.overtimePayForUnstable.status"
                    />
                    <b></b>
                    <div class="describe_content">
                      每日超過標準工時
                      <label
                        class="number_main w90"
                        :class="{
                          disabled:
                            !data_clockTime.overtimePayForUnstable.status,
                        }"
                      >
                        <input
                          type="number"
                          v-model.number="
                            data_clockTime.overtimePayForUnstable.hour
                          "
                          @keypress="numberOnly($event, 5)"
                        />
                      </label>
                      小時的時數，
                      <span> 加班類型依照 </span>
                      <div class="select_box">
                        <label class="select_main">
                          <select
                            v-model="
                              data_clockTime.overtimePayForUnstable
                                .overtimeExchangeType
                            "
                          >
                            <option :value="1">平日加班換加班費</option>
                            <option :value="2">休息日加班換加班費</option>
                            <option :value="3">國定假日加班換加班費</option>
                          </select>
                          <ShowSvg name="arrow_b" />
                        </label>
                      </div>
                      <span>申請加班</span>
                    </div>
                  </label>
                  <!-- <label>
                    <input
                      type="radio"
                      name="overtimePayForUnstable"
                      :value="true"
                      v-model="data_clockTime.overtimePayForUnstable.status"
                    />
                    <b></b>
                    每日超過標準工時

                    小時的時數，加班類型依

                    申請加班
                  </label> -->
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
                  <label>
                    <input
                      type="radio"
                      name="goOutAutoCheckin"
                      :value="1"
                      v-model="data_clockTime.goOutAutoCheckin"
                    />
                    <b></b>
                    外出時間遇上下班，職員可勾選免打卡，「是」由系統自動新增打卡紀錄，「否」先行選擇打卡規則，由系統自動新增打卡紀錄
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="goOutAutoCheckin"
                      :value="2"
                      v-model="data_clockTime.goOutAutoCheckin"
                    />
                    <b></b>
                    不開放
                  </label>
                </div>
              </div>
            </div>
          </div>

          <!-- 打卡過早/過晚需提示 -->
          <div class="row_type">
            <div class="row_title">打卡過早/過晚需提示</div>
            <div class="row_content">
              <div class="mix_box flex_column">
                <div class="check_box full">
                  <label class="check_main">
                    <input
                      type="checkbox"
                      v-model="data_clockTime.checkinHint.unknown"
                    />
                    <b></b>
                    填寫原因僅能從公司提供的選項中選取
                    <RouterLink v-if="routeLimit_Option?.isRead" :to="{name:'OptionList'}" class="c_main linkuse">
                      選項管理
                    </RouterLink>
                  </label>
                </div>

                <div class="radio_box full">
                  <div class="radio_main flex_column">
                    <p class="option_title">上班打卡</p>
                    <label class="has_describe">
                      <input
                        type="radio"
                        :value="1"
                        name="checkinHintType"
                        v-model="data_clockTime.checkinHint.checkinHintType"
                      />
                      <b></b>
                      <div class="describe_content">
                        上班開始前
                        <div
                          class="select_box"
                          :class="{
                            disabled:
                              data_clockTime.checkinHint.checkinHintType !== 1,
                          }"
                        >
                          <label class="select_main">
                            <select
                              v-model="data_clockTime.checkinHint.checkinMins"
                            >
                              <option value="0" hidden>0</option>
                              <template v-for="min in 60" :key="min">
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
                    <p class="option_title">下班打卡</p>
                    <label class="has_describe">
                      <input
                        type="radio"
                        :value="2"
                        name="checkinHintType"
                        v-model="data_clockTime.checkinHint.checkinHintType"
                      />
                      <b></b>
                      <div class="describe_content">
                        下班開始後
                        <div
                          class="select_box"
                          :class="{
                            disabled:
                              data_clockTime.checkinHint.checkinHintType !== 2,
                          }"
                        >
                          <label class="select_main">
                            <select
                              v-model="data_clockTime.checkinHint.checkoutMins"
                            >
                              <option value="0" hidden>0</option>
                              <template v-for="min in 60" :key="min">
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
                </div>
              </div>
            </div>
          </div>

          <!-- 遲到扣薪設定 -->
          <div class="row_type">
            <div class="row_title">遲到扣薪設定</div>
            <div class="row_content">
              <div class="radio_box full">
                <div class="radio_main flex_column">
                  <label>
                    <input
                      type="radio"
                      :value="1"
                      name="lateTaxType"
                      v-model="data_clockTime.lateTax.lateTaxType"
                    />
                    <b></b>
                    無，一律請假申請
                  </label>
                  <label>
                    <input
                      type="radio"
                      :value="2"
                      name="lateTaxType"
                      v-model="data_clockTime.lateTax.lateTaxType"
                    />
                    <b></b>
                    月薪制勞工：月薪 ÷ 30 日 ÷ 8 小時 ÷ 60 分鐘 ×
                    當月實際遲到分鐘 = 當月應扣工資
                  </label>
                  <label>
                    <input
                      type="radio"
                      :value="3"
                      name="lateTaxType"
                      v-model="data_clockTime.lateTax.lateTaxType"
                    />
                    <b></b>
                    時薪制勞工：時薪 ÷ 60 分鐘 × 當月實際遲到分鐘 = 當月應扣工資
                  </label>

                  <label class="has_describe">
                    <input
                      type="radio"
                      :value="4"
                      name="lateTaxType"
                      v-model="data_clockTime.lateTax.lateTaxType"
                    />
                    <b></b>
                    <div class="describe_content">
                      遲到未滿 1 小時以 1 小時計算扣薪
                      <label
                        class="number_main w90"
                        :class="{
                          disabled: data_clockTime.lateTax.lateTaxType !== 4,
                        }"
                      >
                        <input
                          type="number"
                          v-model.number="data_clockTime.lateTax.hourTax"
                          @keypress="numberOnly($event, 5)"
                        />
                      </label>
                      元
                    </div>
                  </label>

                  <label class="has_describe">
                    <input
                      type="radio"
                      :value="5"
                      name="lateTaxType"
                      v-model="data_clockTime.lateTax.lateTaxType"
                    />
                    <b></b>
                    <div class="describe_content">
                      遲到 1 分鐘計算扣薪
                      <label
                        class="number_main w90"
                        :class="{
                          disabled: data_clockTime.lateTax.lateTaxType !== 5,
                        }"
                      >
                        <input
                          type="number"
                          v-model.number="data_clockTime.lateTax.minTax"
                          @keypress="numberOnly($event, 5)"
                        />
                      </label>
                      元
                    </div>
                  </label>

                  <label class="has_describe">
                    <input
                      type="radio"
                      :value="6"
                      name="lateTaxType"
                      v-model="data_clockTime.lateTax.lateTaxType"
                    />
                    <b></b>
                    <div class="describe_content">
                      遲到逾 15 分鐘，每逾 1 分鐘計算扣薪

                      <label
                        class="number_main w90"
                        :class="{
                          disabled: data_clockTime.lateTax.lateTaxType !== 6,
                        }"
                      >
                        <input
                          type="number"
                          v-model.number="data_clockTime.lateTax.minTaxAfter15"
                          @keypress="numberOnly($event, 5)"
                        />
                      </label>

                      元
                    </div>
                  </label>

                  <label>
                    <input
                      type="radio"
                      :value="7"
                      name="lateTaxType"
                      v-model="data_clockTime.lateTax.lateTaxType"
                    />
                    <b></b>
                    遲到超過 10 分鐘，以半小時計算扣薪
                  </label>
                </div>
              </div>
            </div>
          </div>

          <!-- 補卡限制 -->
          <div class="row_type">
            <div class="row_title">補卡限制</div>
            <div class="row_content">
              <div class="radio_box full">
                <div class="radio_main flex_column">
                  <p class="option_title">員工補卡申請時間限制</p>
                  <label>
                    <input
                      type="radio"
                      :value="1"
                      name="dayLimitType"
                      v-model="
                        data_clockTime.compensateLimit.dayLimit.dayLimitType
                      "
                    />
                    <b></b>
                    系統預設（30內完成補卡）
                  </label>

                  <label class="has_describe">
                    <input
                      type="radio"
                      :value="2"
                      name="dayLimitType"
                      v-model="
                        data_clockTime.compensateLimit.dayLimit.dayLimitType
                      "
                    />
                    <b></b>
                    <div
                      class="describe_content"
                      :class="{
                        disabled:
                          !data_clockTime.compensateLimit.dayLimit
                            .dayLimitType === 2,
                      }"
                    >
                      缺卡
                      <div class="select_box">
                        <label class="select_main">
                          <select
                            v-model="
                              data_clockTime.compensateLimit.dayLimit.days
                            "
                          >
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
                    <input
                      type="radio"
                      :value="1"
                      name="timesLimitType"
                      v-model="
                        data_clockTime.compensateLimit.timesLimit.timesLimitType
                      "
                    />
                    <b></b>
                    無限制
                  </label>

                  <label class="has_describe">
                    <input
                      type="radio"
                      :value="2"
                      name="timesLimitType"
                      v-model="
                        data_clockTime.compensateLimit.timesLimit.timesLimitType
                      "
                    />
                    <b></b>
                    <div
                      class="describe_content"
                      :class="{
                        disabled:
                          !data_clockTime.compensateLimit.timesLimit
                            .timesLimitType === 2,
                      }"
                    >
                      每月不得超過
                      <div class="select_box">
                        <label class="select_main">
                          <select
                            v-model="
                              data_clockTime.compensateLimit.timesLimit.times
                            "
                          >
                            <option value="0" hidden>0</option>
                            <template v-for="day in 31" :key="day">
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

          <!-- 備註 -->
          <div class="row_type">
            <div class="row_title">備註</div>

            <div class="row_content">
              <div class="textarea_box full">
                <label>
                  <textarea
                    cols="30"
                    rows="10"
                    v-model="data_clockTime.reason"
                  ></textarea>
                  <b class="title">備註</b>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Form>

    <div class="btn_box jcc">
      <button
        type="submit"
        form="checkIn_form"
        class="btn yellow img_w16 l_size"
      >
        <img src="@/assets/img/icon/save.svg" />
        存檔
      </button>
      <button class="btn gray l_size" @click="">
        <img src="@/assets/img/icon/restore.svg" />
        重設
      </button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/scss/parameter" as *;

.table_box {
  margin-top: 2.5rem;
}

.datePicker {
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

.text_box {
  &.type_red {
    .flexible::before {
      color: $C_RED;
    }
  }

  .text_main {
    &.flexible {
      position: relative;

      &::before {
        content: "min";
        position: absolute;
        top: 50%;
        right: 1rem;
        transform: translateY(-50%);
      }

      input {
        padding-right: 3rem;
      }
    }

    b:nth-of-type(2) {
      left: 4.65rem;

      &.focus {
        left: 4.65rem;
      }
    }
  }
}

.search_box {
  align-items: flex-start !important;

  @include rwd1023 {
    align-items: unset;
  }
}

.type_red {
  :deep(input) {
    border-color: $C_RED !important;
  }
}
</style>
