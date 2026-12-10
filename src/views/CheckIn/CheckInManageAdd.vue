<script setup>
import ShowSvg from "@/components/ShowSvg.vue";
import UserInformation from "@/components/UserInformation.vue";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreCheckIn } from "@/store/checkIn";
import { storeToRefs } from "pinia";
import { onMounted, ref, watch, watchEffect } from "vue";
import { computed } from "@vue/reactivity";
import { useRoute, useRouter } from "vue-router";
// 3rd party plugin
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import { NConfigProvider, NTimePicker } from "naive-ui";
import dayjs from "dayjs";

// out title
defineProps({
  title: String,
});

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
    early_min: null,
    later_min: null,
  },
  time_breakStart: null,
  time_breakEnd: null,
  workTotalTime: null,
  checkinOrNot: false,
  checkinEquipment: [],
  time_overtimeStart: null,
  overtimeLimit: {
    selected: "",
    monthTotalHour: null,
    dateInMonth: null,
    quarterStandard: "",
    quarterTotalHour: null,
    overTimePerDay12: false,
  },
  overtimeUnit: null,
  overtimePay: "",
  goOutAutoCheckin: "",
  checkinHint: {
    unknown: [],
    selected: "",
    mins: null,
  },
  lateTax: {
    selected: "",
    money: null,
  },
  compensateLimit: {
    timeLimit: {
      selected: "",
      days: null,
    },
    timesLimit: {
      selected: "",
      times: null,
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
const schema = Yup.object().shape({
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
  flexible_early_min: Yup.mixed().test(
    "flexible_early_min",
    "彈性分鐘欄位必為數字",
    (value) => !isNaN(value)
  ),
  flexible_later_min: Yup.mixed().test(
    "flexible_later_min",
    "彈性分鐘欄位必為數字",
    (value) => !isNaN(value)
  ),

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

// Datepicker
const format = (date) => {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  return `${year}/${month}/${day}`;
};

// Naive timepicker
const focusTarget = ref();
const focusStatus = (event) => {
  focusTarget.value = event.target;
  event.target.classList.add("focus");
};

const blur = () => {
  focusTarget.value.classList.remove("focus");
};

const mins = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
const themeOverrides = {
  common: {
    primaryColor: "#18bfbf",
  },
  Input: {
    border: "none",
    borderHover: "1px solid transparent",
    borderFocus: "none",
    boxShadowFocus: "none",
    boxShadowError: "none",
    caretColor: "currentColor",
    iconSize: "18px",
    suffixTextColor: "currentColor",
  },
  Alert: {
    border: "3px solid blue",
  },
  TimePicker: {
    iconColor: "currentColor",
  },
};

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

watchEffect(() => {

});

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
  // router.push({ name: "CheckInManage" });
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
          <!-- select_box -->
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
                  <option value="" disabled>公司名稱</option>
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

          <!-- text_box -->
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

          <!-- date_box -->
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
          <div class="row_type">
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
          <div class="row_type">
            <div class="row_title one_line">上班彈性時間</div>
            <div class="row_content">
              <div class="radio_box full">
                <div
                  class="radio_main mob_linear flex_wrap"
                  :class="{
                    type_red:
                      errors.flexible_early_min || errors.flexible_later_min,
                  }"
                >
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
                  <div class="radio_has_describe">
                    <label>
                      <input
                        type="radio"
                        name="flexible"
                        :value="true"
                        v-model="data_clockTime.flexible.status"
                      />
                      <b></b>
                      是
                    </label>

                    ，可提前
                    <Field
                      name="flexible_early_min"
                      type="text"
                      maxlength="3"
                      v-model.number="data_clockTime.flexible.early_min"
                    />
                    分鐘或延後
                    <Field
                      name="flexible_later_min"
                      type="text"
                      maxlength="3"
                      v-model.number="data_clockTime.flexible.later_min"
                    />
                    分鐘上班。
                    <span
                      v-if="errors.flexible_early_min"
                      class="remind_text flexible_early_min"
                      >{{ errors.flexible_early_min }}</span
                    >
                    <span
                      v-else-if="errors.flexible_later_min"
                      class="remind_text flexible_later_min"
                      >{{ errors.flexible_later_min }}</span
                    >
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 休息時間 -->
          <div class="row_type">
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
          <div class="row_type">
            <div class="row_title">工時</div>
            <div class="row_content c2">
              <div class="inline_title_box">
                <p class="inline_title">API 資料 hr</p>
              </div>
            </div>
          </div>

          <!-- <div class="row_type">
            <div class="row_title"></div>
            <div class="row_content c2"></div>
          </div> -->

          <!-- <div class="row_type">
            <div class="row_title">上班卡</div>
            <div class="row_content c3">
              <div class="text_box" :class="{ type_red: errors.shiftStart }">
                <label class="text_main">
                  <NConfigProvider :theme-overrides="themeOverrides">
                    <Field type="time" name="shiftStart" v-slot="{ field }">
                      <NTimePicker
                        v-model:formatted-value="clocktimeEdit.shiftStart"
                        value-format="HH:mm"
                        format="HH:mm"
                        placeholder=""
                        :actions="[null]"
                        :minutes="mins"
                        @blur="blur"
                        @focus="focusStatus"
                        v-bind="field"
                        :is-hour-disabled="shiftStartHourDisabled"
                        :is-min-disabled="shiftStartMinDisabled"
                        @update:value="overtimeHoursChange($event)"
                      >
                        <template #icon>
                          <ShowSvg name="clock-wide" />
                        </template>
                      </NTimePicker>
                    </Field>
                  </NConfigProvider>

                  <span v-show="errors.shiftStart" class="remind_text">{{
                    errors.shiftStart
                  }}</span>

                  <b class="title" :class="{ focus: clocktimeEdit.shiftStart }"
                    >上班時間</b
                  >
                </label>
              </div>
              <div class="inline_title_box">
                <p class="inline_title">工時 {{ dayTime }} hr</p>
              </div>
            </div>
          </div> -->

          <!-- <div class="row_type">
            <div class="row_title">午休</div>

            <div class="row_content c3">
              <div class="text_box" :class="{ type_red: errors.breakStart }">
                <label class="text_main">
                  <NConfigProvider :theme-overrides="themeOverrides">
                    <Field type="time" name="breakStart" v-slot="{ field }">
                      <NTimePicker
                        v-model:formatted-value="clocktimeEdit.breakStart"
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
                      >
                        <template #icon>
                          <ShowSvg name="clock-wide" />
                        </template>
                      </NTimePicker>
                    </Field>
                  </NConfigProvider>

                  <span v-show="errors.breakStart" class="remind_text">{{
                    errors.breakStart
                  }}</span>

                  <b class="title" :class="{ focus: clocktimeEdit.breakStart }"
                    >午休開始</b
                  >
                </label>
              </div>

              <div class="text_box" :class="{ type_red: errors.breakEnd }">
                <label class="text_main">
                  <NConfigProvider :theme-overrides="themeOverrides">
                    <Field type="time" name="breakEnd" v-slot="{ field }">
                      <NTimePicker
                        v-model:formatted-value="clocktimeEdit.breakEnd"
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
                      >
                        <template #icon>
                          <ShowSvg name="clock-wide" />
                        </template>
                      </NTimePicker>
                    </Field>
                  </NConfigProvider>

                  <span v-show="errors.breakEnd" class="remind_text">{{
                    errors.breakEnd
                  }}</span>

                  <b class="title" :class="{ focus: clocktimeEdit.breakEnd }"
                    >午休結束</b
                  >
                </label>
              </div>

              <div class="inline_title_box">
                <p class="inline_title">工時 {{ breakTime }} hr</p>
              </div>
            </div>
          </div>

          <div class="row_type">
            <div class="row_title">下班卡</div>

            <div class="row_content c3">
              <div class="text_box" :class="{ type_red: errors.shiftEnd }">
                <label class="text_main">
                  <NConfigProvider :theme-overrides="themeOverrides">
                    <Field type="time" name="shiftEnd" v-slot="{ field }">
                      <NTimePicker
                        v-model:formatted-value="clocktimeEdit.shiftEnd"
                        value-format="HH:mm"
                        format="HH:mm"
                        placeholder=""
                        :actions="[null]"
                        :minutes="mins"
                        @blur="blur"
                        @focus="focusStatus"
                        v-bind="field"
                      >
                        <template #icon>
                          <ShowSvg name="clock-wide" />
                        </template>
                      </NTimePicker>
                    </Field>
                  </NConfigProvider>

                  <span v-show="errors.shiftEnd" class="remind_text">{{
                    errors.shiftEnd
                  }}</span>

                  <b class="title" :class="{ focus: clocktimeEdit.shiftEnd }"
                    >下班時間</b
                  >
                </label>
              </div>

              <div class="inline_title_box">
                <p class="inline_title">工時 {{ breakTime }} hr</p>
              </div>
            </div>
          </div>

          <div class="row_type">
            <div class="row_title">上班彈性時間</div>

            <div class="row_content c3">
              <div class="text_box" :class="{ type_red: errors.flexible }">
                <label class="text_main flexible">
                  <Field
                    type="text"
                    name="flexible"
                    v-model="clocktimeEdit.flexibleMinute"
                    required
                  ></Field>
                  <span v-show="errors.flexible" class="remind_text">
                    {{ errors.flexible }}
                  </span>
                </label>
              </div>
            </div>
          </div>

          <div class="row_type">
            <div class="row_title">簽退截止時間</div>

            <div class="row_content c3">
              <div class="text_box" :class="{ type_red: errors.lastClocktime }">
                <label class="text_main">
                  <NConfigProvider :theme-overrides="themeOverrides">
                    <Field type="time" name="lastClocktime" v-slot="{ field }">
                      <NTimePicker
                        v-model:formatted-value="clocktimeEdit.lastClocktime"
                        value-format="HH:mm"
                        format="HH:mm"
                        placeholder=""
                        :actions="[null]"
                        :minutes="mins"
                        @blur="blur"
                        @focus="focusStatus"
                        v-bind="field"
                      >
                        <template #icon>
                          <ShowSvg name="clock-wide" />
                        </template>
                      </NTimePicker>
                    </Field>
                  </NConfigProvider>

                  <span v-show="errors.lastClocktime" class="remind_text">{{
                    errors.lastClocktime
                  }}</span>

                  <b
                    class="title"
                    :class="{ focus: clocktimeEdit.lastClocktime }"
                    >截止時間</b
                  >
                </label>
              </div>
            </div>
          </div>

          <div class="row_type">
            <div class="row_title">加班起算時間</div>

            <div class="row_content c3">
              <div class="text_box" :class="{ type_red: errors.workOvertime }">
                <label class="text_main">
                  <NConfigProvider :theme-overrides="themeOverrides">
                    <Field type="time" name="workOvertime" v-slot="{ field }">
                      <NTimePicker
                        v-model:formatted-value="clocktimeEdit.workOvertime"
                        value-format="HH:mm"
                        format="HH:mm"
                        placeholder=""
                        :actions="[null]"
                        :minutes="mins"
                        @blur="blur"
                        @focus="focusStatus"
                        v-bind="field"
                      >
                        <template #icon>
                          <ShowSvg name="clock-wide" />
                        </template>
                      </NTimePicker>
                    </Field>
                  </NConfigProvider>

                  <span v-show="errors.workOvertime" class="remind_text">{{
                    errors.workOvertime
                  }}</span>

                  <b
                    class="title"
                    :class="{ focus: clocktimeEdit.workOvertime }"
                    >截止時間</b
                  >
                </label>
              </div>
            </div>
          </div>

          <div class="row_type">
            <div class="row_title">打卡方式</div>

            <div class="row_content">
              <div class="radio_box" :class="{ type_red: errors.clockType }">
                <div class="radio_main checkType">
                  <label class="inputC&R">
                    <Field
                      name="clockType"
                      type="checkbox"
                      value="IP"
                      v-model="clocktimeEdit.clockType"
                    ></Field>
                    <b></b>
                    <span>IP位置</span>
                  </label>
                  <label class="inputC&R">
                    <Field
                      name="clockType"
                      type="checkbox"
                      value="GPS"
                      v-model="clocktimeEdit.clockType"
                    ></Field>
                    <b></b>
                    <span>GPS</span>
                  </label>
                  <span v-show="errors.clockType" class="remind_text">
                    {{ errors.clockType }}
                  </span>
                </div>
              </div>
            </div>
          </div> -->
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
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/scss/parameter" as *;

.table_box {
  margin-top: 2.5rem;
}

.row_type {
  .radio_box {
    padding: 1rem 0;
  }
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
