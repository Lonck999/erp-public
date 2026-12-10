<script setup>
import UserInformation from "@/components/UserInformation.vue";
import ShowSvg from "@/components/ShowSvg.vue";
import LightBox from "@/components/LightBox.vue";
import { useStoreDropdowns } from "@/store/dropdowns";
import { storeToRefs } from "pinia";
import { onMounted, onUnmounted, ref, watch } from "vue";
import { useStoreOverTime } from "@/store/overtime";
import { useRouter, onBeforeRouteLeave } from "vue-router";
import { resetEvent } from "@/assets/js/common.js";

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

defineProps({
  title: String,
});

// common store
const storeCommon = useStoreDropdowns();
const { getResultDropdownWorkOvertime: workOvertimeDropdown } =
  storeToRefs(storeCommon);
const { actionGetDropdownWorkOvertimePayMethodAsync: getDropdownWorkOvertime } =
  storeCommon;

// overtime store
const storeOvertime = useStoreOverTime();
const {
  param_checkWorkOvertime: param_checkOvertime,
  param_addWorkOvertime: param_addOvertime,
  getterCheckWorkOvertime: data_checkOvertime,
  res_addWorkOvertime,
  data_checkWorkOvertime,
} = storeToRefs(storeOvertime);
const { getCheckWorkOvertime, postWorkOvertime } = storeOvertime;

const router = useRouter();

onMounted(async () => {
  getDropdownWorkOvertime();
});

const format = (date) => {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  return `${year}/${month}/${day}`;
};

//加班時間 API
const overHours = ref();
const monthOverHours = ref();
const todayOverHours = ref();
const errorMessage = ref("");

const sendOvertimeHour = async () => {
  if (
    param_checkOvertime.value.workOvertimeDate &&
    param_checkOvertime.value.workOvertimeStartDate &&
    param_checkOvertime.value.workOvertimeHours
  ) {
    document.querySelector("body").classList.add("loading");
    param_checkOvertime.value.workOvertimeDate = format(
      new Date(param_checkOvertime.value.workOvertimeDate)
    );

    await getCheckWorkOvertime();

    monthOverHours.value = data_checkOvertime.value?.monthWorkOvertimeHours;
    todayOverHours.value = data_checkOvertime.value?.dayWorkOvertimeHours;
    document.querySelector("body").classList.remove("loading");
  }
};

const overtimeDateChange = async (time) => {
  sendOvertimeHour();
};

const overtimeHoursChange = async (rawPayload) => {
  const payload = dayjs(rawPayload).format("HH:mm");

  overHours.value = payload;
  param_checkOvertime.value.workOvertimeStartDate = payload;
  param_addOvertime.value.workOvertimeStartDate = payload;

  sendOvertimeHour();
};

const schema = Yup.object().shape({
  overtimeType: Yup.string().nullable().required("此為必填欄位"),
  overtimeDate: Yup.string().nullable().required("此為必填欄位"),
  overtimeStartTime: Yup.string().required("此為必填欄位"),
  overtimeHours: Yup.string().nullable().required("此為必填欄位"),
  overtimeRemark: Yup.string().nullable().required("此為必填欄位"),
});

const statusText = ref(true);
const showLightBox = ref(false);
const formSubmit = async () => {
  document.querySelector("body").classList.add("loading");
  param_addOvertime.value.workOvertimeDate =
    param_checkOvertime.value.workOvertimeDate;
  param_addOvertime.value.workOvertimeHours =
    param_checkOvertime.value.workOvertimeHours;

  await postWorkOvertime();
  document.querySelector("body").classList.remove("loading");
  showLightBox.value = true;
};
const onInvalidSubmit = ({ values, errors, results }) => {
  if (Object.keys(errors).includes("overtimeRemark")) {
    window.scrollTo({
      top: 100000,
      left: 0,
      behavior: "smooth",
    });
  } else {
    window.scrollTo({
      top: 45,
      left: 0,
      behavior: "smooth",
    });
  }
};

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
  } else {
    param_checkOvertime.value = {
      workOvertimeDate: "",
      workOvertimeStartDate: "",
      workOvertimeHours: null,
    };

    param_addOvertime.value = {
      payMethod: "",
      workOvertimeRemark: "",
      workOvertimeDate: "",
      workOvertimeStartDate: "",
      workOvertimeHours: null,
    };

    data_checkWorkOvertime.value = {};
  }
});
</script>

<template>
  <LightBox :lightBoxSwitch="showLightBox" :small="true" class="">
    <div class="light_remind_text normal">
      <p>
        <img
          v-if="res_addWorkOvertime.status"
          src="@/assets/img/icon/check-mark.svg"
        />
        <img v-else src="@/assets/img/icon/warning.svg" />
      </p>

      <p>
        <template v-if="res_addWorkOvertime.status">加班申請成功</template>
        <template v-else>{{ res_addWorkOvertime.errorMessage }}</template>
      </p>
    </div>

    <div class="btn_box jcc">
      <router-link
        v-if="res_addWorkOvertime.status"
        :to="{ name: 'OvertimeList' }"
        class="btn deep l_size long_size"
      >
        返回加班申請列表
      </router-link>

      <a
        v-else
        href="javascript:;"
        class="btn deep l_size long_size"
        @click="showLightBox = false"
      >
        關閉
      </a>
    </div>
  </LightBox>

  <div class="content_box">
    <UserInformation />

    <p class="out_title">{{ title }}</p>

    <Form
      class="content_main"
      id="overtime_form"
      name="overtime_form"
      @submit="formSubmit"
      @invalid-submit="onInvalidSubmit"
      :validation-schema="schema"
      v-slot="{ errors }"
    >
      <div class="label_form">
        <div class="row_type">
          <div class="row_title d_rwd_none">*加班給付</div>
          <div class="row_content c3">
            <div class="select_box" :class="{ type_red: errors.overtimeType }">
              <label class="select_main">
                <Field
                  as="select"
                  name="overtimeType"
                  required
                  v-model="param_addOvertime.payMethod"
                >
                  <template
                    v-for="option in workOvertimeDropdown.infos"
                    :key="option.value"
                  >
                    <option :value="option.value">{{ option.text }}</option>
                  </template>
                </Field>

                <b class="title">加班給付</b>
                <ShowSvg name="arrow_b" />
              </label>
              <span v-show="errors.overtimeType" class="remind_text">{{
                errors.overtimeType
              }}</span>
            </div>
          </div>
        </div>

        <div class="row_type">
          <div class="row_title d_rwd_none">*加班日期</div>
          <div class="row_content c3">
            <div
              class="text_box date"
              :class="{ type_red: errors.overtimeDate }"
            >
              <label class="text_main has_date">
                <Field type="date" v-slot="{ field }" name="overtimeDate">
                  <Datepicker
                    autoApply
                    class="date_picker_fit"
                    week-start="0"
                    hideOffsetDates
                    locale="zh-TW"
                    showNowButton
                    nowButtonLabel="TODAY"
                    v-model="param_checkOvertime.workOvertimeDate"
                    :class="{ haveVal: param_checkOvertime.workOvertimeDate }"
                    :enableTimePicker="false"
                    :format="format"
                    @update:model-value="overtimeDateChange"
                    v-bind="field"
                  >
                    <template #input-icon>
                      <ShowSvg name="date2" />
                    </template>
                  </Datepicker>
                </Field>

                <b
                  class="title"
                  :class="{ focus: param_checkOvertime.workOvertimeDate }"
                  >加班日期</b
                >
              </label>
              <span v-show="errors.overtimeDate" class="remind_text">{{
                errors.overtimeDate
              }}</span>
            </div>
          </div>
        </div>

        <div class="row_type">
          <div class="row_title d_rwd_none">*開始時間</div>
          <div class="row_content c3">
            <div
              class="text_box"
              :class="{ type_red: errors.overtimeStartTime }"
            >
              <label class="text_main has_date">
                <NConfigProvider :theme-overrides="themeOverrides">
                  <Field
                    type="time"
                    name="overtimeStartTime"
                    v-slot="{ field }"
                  >
                    <NTimePicker
                      v-model:formatted-value="overHours"
                      value-format="HH:mm"
                      format="HH:mm"
                      placeholder=""
                      :actions="[null]"
                      :minutes="mins"
                      @blur="blur"
                      @focus="focusStatus"
                      @update:value="overtimeHoursChange"
                      v-bind="field"
                      :input-readonly="true"
                    >
                      <template #icon>
                        <ShowSvg name="clock-wide" />
                      </template>
                    </NTimePicker>
                  </Field>
                </NConfigProvider>

                <span v-show="errors.overtimeStartTime" class="remind_text">{{
                  errors.overtimeStartTime
                }}</span>

                <b class="title" :class="{ focus: overHours }">*開始時間</b>
              </label>
            </div>
          </div>
        </div>

        <div class="row_type">
          <div class="row_title d_rwd_none">*加班時數</div>
          <div class="row_content c3">
            <div class="select_box" :class="{ type_red: errors.overtimeHours }">
              <div>
                <label class="select_main">
                  <Field
                    as="select"
                    name="overtimeHours"
                    required
                    v-model="param_checkOvertime.workOvertimeHours"
                    @change="overtimeDateChange()"
                  >
                    <option value="" hidden></option>
                    <template v-for="(option, id) in 12" :key="id">
                      <option :value="option">{{ option }}</option>
                    </template>
                  </Field>

                  <b class="title">*加班時數</b>
                  <ShowSvg name="arrow_b" />
                </label>

                <div class="remind_box">
                  <p
                    v-show="todayOverHours < 0"
                    class="c_red remind_text remind_relative"
                  >
                    已超過時數上限
                  </p>
                  <p
                    v-show="data_checkWorkOvertime.errorMessage"
                    class="c_red remind_text remind_relative"
                  >
                    {{ data_checkWorkOvertime.errorMessage }}
                  </p>
                  <span
                    v-show="errors.overtimeHours && todayOverHours !== 0"
                    class="remind_text remind_relative"
                  >
                    {{ errors.overtimeHours }}
                  </span>
                  <div v-if="monthOverHours" class="reminder">
                    <ShowSvg name="warn" />
                    本月可加班時數剩餘 : {{ monthOverHours }} 小時
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="row_type">
          <div class="row_title">結束時間</div>
          <div class="row_content">
            <div class="text_box full">
              <div>
                <p
                  v-if="
                    param_checkOvertime?.workOvertimeStartDate &&
                    data_checkOvertime?.workOvertimeEndDate
                  "
                >
                  {{ data_checkOvertime?.workOvertimeEndDate }}
                </p>
                <p v-else>-- : --</p>
                <div class="reminder warm">
                  <ShowSvg name="warn" />
                  請確認本次加班是否跨越二日，則將其加班合併計算
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="row_type">
          <div class="row_title d_rwd_none">*申請說明</div>
          <div class="row_content">
            <div
              class="textarea_box full"
              :class="{ type_red: errors.overtimeRemark }"
            >
              <label>
                <Field
                  as="textarea"
                  name="overtimeRemark"
                  cols="30"
                  rows="10"
                  v-model="param_addOvertime.workOvertimeRemark"
                  maxlength="200"
                  :data-text="param_addOvertime.workOvertimeRemark.length"
                >
                </Field>

                <b class="title">申請說明</b>
                <span class="textCount">
                  {{ param_addOvertime.workOvertimeRemark.length }} / 200</span
                >

                <span class="remind_text" v-show="errors.overtimeRemark">
                  {{ errors.overtimeRemark }}
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </Form>
    <!-- btn_box -->
    <div class="btn_box jcc">
      <button
        type="submit"
        class="btn yellow img_w16 l_size"
        form="overtime_form"
      >
        <ShowSvg name="send" />送出申請
      </button>
      <router-link
        :to="{ name: 'OvertimeList' }"
        class="btn gray img_w16 l_size use_svg"
        ><ShowSvg name="back" />返回列表</router-link
      >
    </div>
  </div>
</template>

<style lang="scss" scoped></style>
