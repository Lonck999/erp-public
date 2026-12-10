<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { storeToRefs } from "pinia";

// 3rd party plugin
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import { Form, Field, FieldArray } from "vee-validate";
import * as Yup from "yup";
import dayjs from "dayjs";
import { format } from "@/assets/js/common.js";
import { NTimePicker, NConfigProvider } from "naive-ui";
import {
  focusStatus,
  blur,
  mins,
  themeOverrides,
} from "@/assets/js/naiveTimePicker";

import ShowSvg from "@/components/ShowSvg.vue";
import UserInformation from "@/components/UserInformation.vue";
import LightBox from "@/components/LightBox.vue";

import { useStoreCompanyLeave } from "@/store/companyLeave";
import { useStoreEmployeeLeave } from "@/store/employeeLeave";

defineProps({ title: String });

const router = useRouter();
const route = useRoute();

let userData = ref(null);
const storeCompanyLeave = useStoreCompanyLeave();
const { actionGetCompanyLeaveAsync } = storeCompanyLeave;
const { getCompanyLeaveParam, resultCompanyLeave } = storeToRefs(storeCompanyLeave);

const storeEmployeeLeave = useStoreEmployeeLeave();
const { actionPostLeaveAsync } = storeEmployeeLeave;
const { postLeaveApplyRangesData: post_param, resultData } = storeToRefs(storeEmployeeLeave);

const dropdownLeaveTypeList = ref([]);
const dateList = ref([
  {
    companyLeaveHistoryId: null,
    dateStart: null,
    dateEnd: null,
    timeStart: null,
    timeEnd: null,
  }
]);

const employeeId = ref(null);
const employeeGender = ref(0); // M:0 F:1

const fields = ref(null);

onMounted(async () => {
  document.querySelector("body").classList.add("loading");

  userData.value = JSON.parse(localStorage.getItem("erpUserInfo"));
  employeeId.value = parseInt(route.params.employeeId);
  employeeGender.value = parseInt(route.params.gender);

  getCompanyLeaveParam.value.isPage = false;
  getCompanyLeaveParam.value.companyId = parseInt(route.params.companyId);

  await actionGetCompanyLeaveAsync();

  dropdownLeaveTypeList.value = resultCompanyLeave.value.infos;

  document.querySelector("body").classList.remove("loading");
});

onUnmounted(async () => {
});

// Naive timepicker

// 當日期為同一天時的開始時間的hour的disabled判定
const startHourDisabled = (hour, index) => {
  const day = dateList.value[index];

  if (dayjs(day.dateStart).isSame(day.dateEnd, 'day') && day.timeEnd) {
    return hour > parseInt(day.timeEnd.split(":")[0]);
  }
};
// 當日期為同一天時的開始時間的minute的disabled判定
const startMinDisabled = (min, hour, index) => {
  const day = dateList.value[index];

  if (
    dayjs(day.dateStart).isSame(day.dateEnd, 'day') &&
    day.timeEnd &&
    hour === parseInt(day.timeEnd.split(":")[0])
  ) {
    return min >= parseInt(day.timeEnd.split(":")[1]);
  }
};
// 當日期為同一天時的結束時間的hour的disabled判定
const endHourDisabled = (hour, index) => {
  const day = dateList.value[index];

  if (dayjs(day.dateStart).isSame(day.dateEnd, 'day') && day.timeStart) {
    return hour < parseInt(day.timeStart.split(":")[0]);
  }
};
// 當日期為同一天時的結束時間的minute的disabled判定
const endMinDisabled = (min, hour, index) => {
  const day = dateList.value[index];

  if (
    dayjs(day.dateStart).isSame(day.dateEnd, 'day') &&
    day.timeStart &&
    hour === parseInt(day.timeStart.split(":")[0])
  ) {
    return min <= parseInt(day.timeStart.split(":")[1]);
  }
};

// 清除欄位事件
const dateChange = (timeText, index) => {
  const day = dateList.value[index];
  if(timeText === "Start") {
    if (!day.dateStart) {
      day.timeStart = null;
      fields.value[index*5+2].reset();
    }
  } else if (timeText === "End") {
    if (!day.dateEnd) {
      day.timeEnd = null;
      fields.value[index*5+4].reset();
    }
  }

  // 當開始日期大於結束日期，則會清空時間日期/時間
  if (day.dateStart && day.dateEnd) {
    if (dayjs(day.dateStart).isAfter(dayjs(day.dateEnd, 'day'))) {
      dateList.value[index].dateEnd = null;
      dateList.value[index].timeEnd = null;
      fields.value[index*5+3].reset();
      fields.value[index*5+4].reset();
    }

    // 當日期相同時，比較時間大小，若開始時間大於結束時間則會清空結束時間欄位
    if (dayjs(day.dateStart).isSame(dayjs(day.dateEnd), 'day') && (day.timeStart && day.timeEnd)) {
      const startMinutes = parseInt(day.timeStart.split(":")[0]) * 60 + parseInt(day.timeStart.split(":")[1])
      const endMinutes = parseInt(day.timeEnd.split(":")[0]) * 60 + parseInt(day.timeEnd.split(":")[1])
      if (startMinutes >= endMinutes) {
        dateList.value[index].timeEnd = null;
        fields.value[index*5+4].reset();
      }
    }
  }

};

// 增刪表格事件
const SeqEvent = (isAdd, id) => {
  if (isAdd) {
    dateList.value.push({
      companyLeaveHistoryId: null,
      dateStart: null,
      dateEnd: null,
      timeStart: null,
      timeEnd: null,
    });
  } else {
    dateList.value.splice(id, 1);
  }
};

// vee-validate
const schema = computed(() => {
  return Yup.object().shape({
    leaveInfo: Yup.array().of(
      Yup.object().shape({
        companyLeaveHistoryId: Yup.mixed().required("此為必填欄位"),
        dateStart: Yup.mixed().required("此為必填欄位"),
        dateEnd: Yup.mixed().required("此為必填欄位"),
        timeStart: Yup.mixed().required("此為必填欄位"),
        timeEnd: Yup.mixed().required("此為必填欄位"),
      })
    ),
  });
});

// 送出表單
const formSubmit = async () => {
  document.querySelector("body").classList.add("loading");
  message_error.value = [];

  const postPackaging = dateList.value.map((item) => {
    return {
      employeeId: employeeId.value,
      companyLeaveHistoryId: item.companyLeaveHistoryId,
      applyStartDate: `${dayjs(item.dateStart).format("YYYY-MM-DD")} ${item.timeStart}`,
      applyEndDate: `${dayjs(item.dateEnd).format("YYYY-MM-DD")} ${item.timeEnd}`,
    }
  })

  let i = 1;
  for (let item of postPackaging) {
    post_param.value.employeeId = item.employeeId;
    post_param.value.companyLeaveHistoryId = item.companyLeaveHistoryId;
    post_param.value.applyStartDate = item.applyStartDate;
    post_param.value.applyEndDate = item.applyEndDate;
    await actionPostLeaveAsync();
    
    if (!resultData.value.status) {
      message_error.value.push(`第 ${i} 筆資料傳送失敗，錯誤訊息：${JSON.parse(JSON.stringify(resultData.value.errorMessage))}`);
    }
    i++;
  }
  if (message_error.value.length > 0) {
      showLightBox.value = true;
      document.querySelector("body").classList.remove("loading");
      return;
    }
  document.querySelector("body").classList.remove("loading");
  router.push({name: "EmployeeLeaveApplyList",})
};

// 表單驗證失敗時
const onInvalidSubmit = ({ values, errors, results }) => {
  const target = document.querySelector(".type_red");
  if (target) {
    const ww = window.innerWidth;
    let height;
    if (ww < 1024) {
      height = target.offsetTop - 88;
    } else {
      height = target.offsetTop - 16;
    }

    window.scroll({
      top: height,
      behavior: "smooth",
    });
  }
};

// lightbox -------
const showLightBox = ref(false);
const message_error = ref([]);

</script>

<template>
  <div class="content_box">
    <UserInformation />

    <LightBox :lightBoxSwitch="showLightBox" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <template v-for="(error, idx) in message_error" :key="idx">
          <p> {{ error }} </p>
        </template>
      </div>
      <div class="btn_box jcc">
        <a
          href="javascript:;"
          class="btn deep l_size long_size"
          @click="(showLightBox = false), (message_error = [])"
        >
          關閉
        </a>
      </div>
    </LightBox>

    <p class="out_title">{{ title }}</p>
    <div class="tool_box">
      <div class="btn_box listUse noBgColor">
        <router-link
          :to="{
            name: 'EmployeeLeaveApplyList',
          }"
          class="btn yellow use_svg"
        >
          <ShowSvg name="detail" />
          查看紀錄
        </router-link>
      </div>
    </div>
    <Form
      class="content_main mt_0"
      id="date_form"
      name="date_form"
      @submit="formSubmit"
      @invalid-submit="onInvalidSubmit"
      :validation-schema="schema"
      v-slot="{ errors }"
    >
      <FieldArray name="leaveInfo">
        <fieldset
          class="forLeaveInfo"
          v-for="(day, index) in dateList"
          :key="day.key"
        >
          <div class="label_form forDate">
            <!-- <p>{{ errors }}</p> -->
            <!-- 申請假別 -->
            <div class="row_type" :class="{ right_icon: index !== 0 }">
              <div class="row_title d_rwd_none">*申請假別</div>
              <div class="row_content c2 break gap_small has_right_icon">
                <div
                  class="select_box"
                  :class="{ type_red: errors[`leaveInfo[${index}].companyLeaveHistoryId`] }"
                >
                  <label class="select_main">
                    <Field
                    as="select"
                    :name="`leaveInfo[${index}].companyLeaveHistoryId`"
                    required
                    v-model="day.companyLeaveHistoryId"
                    ref="fields"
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
                            employeeGender === 0 && item.leaveType === '06',
                          }"
                        >
                        {{ item.leaveName }}
                      </option>
                    </template>
                    </Field>

                    <b class="title">申請假別</b>
                    <ShowSvg name="arrow_b" />
                  </label>
                  <span
                    v-show="errors[`leaveInfo[${index}].companyLeaveHistoryId`]"
                    class="remind_text"
                  >
                    {{ errors[`leaveInfo[${index}].companyLeaveHistoryId`] }}
                  </span>
                </div>
              </div>
              <a
                href="javascript:;"
                @click="SeqEvent(false, index)"
                class="icon"

                v-if="index !== 0"
              >
              <ShowSvg name="remove" />
              </a>
            </div>
    
            <!-- 開始時間 -->
            <div class="row_type">
              <div class="row_title d_rwd_none">*開始時間</div>
              <div class="row_content c3">
                <div
                  class="text_box date"
                  :class="{ type_red: errors[`leaveInfo[${index}].dateStart`] }"
                >
                  <label class="text_main has_date">
                    <Field type="date" v-slot="{ field }" :name="`leaveInfo[${index}].dateStart`" ref="fields">
                      <Datepicker
                        class="date_picker_fit"
                        :class="{ haveVal: day.dateStart }"
                        week-start="0"
                        locale="zh-TW"
                        v-model="day.dateStart"
                        v-bind="field"
                        autoApply
                        showNowButton
                        nowButtonLabel="TODAY"
                        hideOffsetDates
                        :enableTimePicker="false"
                        :format="format"
                        :minDate="null"
                        @update:model-value="dateChange('Start', index)"
                      >
                        <template #input-icon>
                          <ShowSvg name="date2" />
                        </template>
                      </Datepicker>
                    </Field>
    
                    <b class="title" :class="{ focus: day.dateStart }">開始日期</b>
                  </label>
                  <span
                    v-show="errors[`leaveInfo[${index}].dateStart`]"
                    class="remind_text"
                  >
                    {{ errors[`leaveInfo[${index}].dateStart`] }}
                  </span>
                </div>
    
                <div
                  class="text_box"
                  :class="{ type_red: errors[`leaveInfo[${index}].timeStart`] }"
                >
                  <label class="text_main has_date" :class="{ disabled: !day.dateStart }">
                    <NConfigProvider :theme-overrides="themeOverrides">
                      <Field type="time" :name="`leaveInfo[${index}].timeStart`" v-slot="{ field, handleReset }" ref="fields" :validateOnChange="true">
                        <NTimePicker
                          v-bind="field"
                          v-model:formatted-value="day.timeStart"
                          value-format="HH:mm"
                          format="HH : mm"
                          placeholder=""
                          :minutes="mins"
                          @blur="blur"
                          @focus="focusStatus"
                          :actions="null"
                          :is-hour-disabled="(hour) => startHourDisabled(hour, index)"
                          :is-minute-disabled="(minute, hour) => startMinDisabled(minute, hour, index)"
                          :input-readonly="true"
                        >
                          <template #icon>
                            <ShowSvg name="clock-wide"></ShowSvg>
                          </template>
                        </NTimePicker>
                      </Field>
                    </NConfigProvider>
    
                    <b class="title" :class="{ focus: day.timeStart }">開始時間</b>
    
                    <span
                    v-show="errors[`leaveInfo[${index}].timeStart`]"
                    class="remind_text"
                    >
                      {{ errors[`leaveInfo[${index}].timeStart`] }}
                    </span>
                  </label>
                </div>
              </div>
            </div>
    
            <!-- 結束時間 -->
            <div class="row_type">
              <div class="row_title d_rwd_none">*結束時間</div>
              <div class="row_content c3">
                <div
                  class="text_box date"
                  :class="{ type_red: errors[`leaveInfo[${index}].dateEnd`] }"
                >
                  <label class="text_main has_date">
                    <Field type="date" v-slot="{ field }" :name="`leaveInfo[${index}].dateEnd`" ref="fields">
                      <Datepicker
                        class="date_picker_fit"
                        :class="{ haveVal: day.dateEnd }"
                        v-model="day.dateEnd"
                        v-bind="field"
                        week-start="0"
                        locale="zh-TW"
                        autoApply
                        showNowButton
                        nowButtonLabel="TODAY"
                        hideOffsetDates
                        :format="format"
                        :minDate="day.dateStart"
                        :enableTimePicker="false"
                        @update:model-value="dateChange('End', index)"
                      >
                        <template #input-icon>
                          <ShowSvg name="date2" />
                        </template>
                      </Datepicker>
                    </Field>
    
                    <b class="title" :class="{ focus: day.dateEnd }">結束日期</b>
                  </label>
                  <span
                    v-show="errors[`leaveInfo[${index}].dateEnd`]"
                    class="remind_text"
                  >
                    {{ errors[`leaveInfo[${index}].dateEnd`] }}
                  </span>
                </div>
    
                <div
                  class="text_box"
                  :class="{ type_red: errors[`leaveInfo[${index}].timeEnd`] }"
                >
                  <label class="text_main has_date" :class="{ disabled: !day.dateEnd }">
                    <NConfigProvider :theme-overrides="themeOverrides">
                      <Field type="time" :name="`leaveInfo[${index}].timeEnd`" v-slot="{ field, handleReset }" ref="fields">
                        <NTimePicker
                          v-bind="field"
                          v-model:formatted-value="day.timeEnd"
                          value-format="HH:mm"
                          format="HH : mm"
                          placeholder=""
                          :minutes="mins"
                          @blur="blur"
                          @focus="focusStatus"
                          :actions="null"
                          :is-hour-disabled="(hour) => endHourDisabled(hour, index)"
                          :is-minute-disabled="(minute, hour) => endMinDisabled(minute, hour, index)"
                          :input-readonly="true"
                        >
                          <template #icon>
                            <ShowSvg name="clock-wide"></ShowSvg>
                          </template>
                        </NTimePicker>
                      </Field>
                    </NConfigProvider>
    
                    <b class="title" :class="{ focus: day.timeEnd }">結束時間</b>
    
                    <span
                      v-show="errors[`leaveInfo[${index}].timeEnd`]" 
                      class="remind_text"
                    >
                      {{ errors[`leaveInfo[${index}].timeEnd`] }}
                    </span>
                  </label>
                </div>
              </div>
            </div>
    
          </div>
        </fieldset>
      </FieldArray>
      <div class="addLinkBox">
        <a
          href="javascript:;"
          class="c_main linkuse w_100"
          @click="SeqEvent(true)"
          >+ 新增</a
        >
      </div>
    </Form>

    <div class="btn_box jcc">
      <button
        type="submit"
        form="date_form"
        class="btn yellow img_w16 l_size"
      >
        <ShowSvg name="send" />送出申請
      </button>

      <router-link :to="{ name: 'EmployeeList' }" class="btn gray l_size">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link>
    </div>
  </div>
</template>
