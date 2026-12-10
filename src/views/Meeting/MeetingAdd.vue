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
import { useStoreMeeting } from "@/store/meeting";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useRoute, useRouter } from "vue-router";
import LightBox from "@/components/LightBox.vue";
import { storeToRefs } from "pinia";

defineProps({ title: String });

// data
let userData = ref(null);

const route = useRoute();
const router = useRouter();

// store
const store = useStoreMeeting();
const { param_postMeeting: paramPost } = storeToRefs(store);
const { actionPostMeeting, initParamPostMeeting } = store;

const storeDropdowns = useStoreDropdowns();
const {
  resultDropdownMeetingRoom: dd_meetingRoom,
  resultDropdownMeetingRoomRentPurpose: dd_rentPurpose,
} = storeToRefs(storeDropdowns);
const {
  actionGetDropdownMeetingRoomAsync,
  actionGetDropdownMeetingRoomRentPurposeAsync,
} = storeDropdowns;

onUnmounted(() => {
  // 該事件在跳轉時執行
  const whitelist = ["MeetingList", "MeetingAdd", "MeetingView", "MeetingInsetList"];
  // 設置白名單，訪問以下的名稱就可以保留搜尋條件
  if (
    whitelist.indexOf(router.options.history.state.current.split("/")[1]) === -1
  ) {
    sessionStorage.removeItem("storeData");
    // 跳轉到非白名單的頁面，移除儲存的搜尋條件
  }
  storeDropdowns.$reset();
  initParamPostMeeting();
});

onMounted(async () => {
  document.querySelector("body").classList.add("loading");
  userData.value = JSON.parse(localStorage.getItem("erpUserInfo"));

  Promise.all([
    await actionGetDropdownMeetingRoomAsync(),
    await actionGetDropdownMeetingRoomRentPurposeAsync(),
  ]);
  if (route.params.y && route.params.m && route.params.d) {
    orgStartDate.value = format(
      new Date(`${route.params.y}/${route.params.m}/${route.params.d}`)
    );

    updateDropdown(orgStartDate.value);
  }

  document.querySelector("body").classList.remove("loading");
});

// Time data
const orgStartDate = ref(null); // format: Date obj
const today = computed(() => dayjs().format("YYYY-MM-DD"));

// Naive timepicker
const startDate = computed(() =>
  dayjs(orgStartDate.value).format("YYYY-MM-DD")
);
const startTime = ref(null); // format: "00:00"
const endTime = ref(null);
const startHour = computed(() => startTime.value.split(":")[0]);
const startMin = computed(() => startTime.value.split(":")[1]);
const endHour = computed(() => endTime.value.split(":")[0]);
const endMin = computed(() => endTime.value.split(":")[1]);

// post param
const rentStartTime = computed(() => `${startDate.value} ${startTime.value}`);
const rentEndTime = computed(() => `${startDate.value} ${endTime.value}`);

// Naive timepicker 時間選取的disable判定
const startHourDisabled = (hour) => {
  if (startDate.value === today.value) {
    return hour < dayjs().format("HH");

    // } else if (endTime.value) {
    // 	return hour > endHour.value;
  }
};

const startMinDisabled = (min, selectedHour) => {
  if (endTime.value && selectedHour === Number(endHour.value)) {
    return min >= endMin.value;
  }
};

const endHourDisabled = (hour) => {
  // 	if (startDate.value === today.value) {
  // 		return hour < dayjs().format('HH');

  // 	} else if (startTime.value) {
  // 		return hour < startHour.value;
  // }
  if (startTime.value) {
    return hour < startHour.value;
  }
};

const endMinDisabled = (min, selectedHour) => {
  if (startTime.value && selectedHour === Number(startHour.value)) {
    return min <= startMin.value;
  }
};

// 當選擇時間改變時，就去更新會議室下拉選單，判斷該時間是否有人租借
const updateDropdown = async (mode) => {
  if (startTime.value && endTime.value && mode === "end") {
    if (startHour.value > endHour.value) {
      startTime.value = null;
    }
  }
  if (startTime.value && endTime.value && mode === "start") {
    if (startHour.value > endHour.value) {
      endTime.value = null;
    }
  }

  if (orgStartDate.value && startTime.value && endTime.value) {
    document.querySelector("body").classList.add("loading");

    const params = {
      startTime: rentStartTime.value,
      endTime: rentEndTime.value,
    };
    await actionGetDropdownMeetingRoomAsync(params);

    document.querySelector("body").classList.remove("loading");
  }
};

const clearTime = () => {
  startTime.value = null;
  endTime.value = null;
};

// vee-validate
const schema = computed(() => {
  return Yup.object().shape({
    meetingRoomName: Yup.string().nullable().required("此為必填欄位"),
    // meetingStartDate: Yup.string().nullable().required("此為必填欄位"),
    meetingStartDate: Yup.string()
      .nullable()
      .test("time_test", "此為必填欄位", (value) => {
        return orgStartDate.value;
      }),
    meetingStartTime: Yup.mixed().test(
      "time_test",
      "此為必填欄位",
      (value) => !!startTime.value
    ),
    meetingEndTime: Yup.string().nullable().required("此為必填欄位"),
    meetingEndTime: Yup.mixed().test(
      "time_test",
      "此為必填欄位",
      (value) => !!endTime.value
    ),
  });
});

const formSubmit = () => {
  sendEvent();
};

const sendEvent = async () => {
  document.querySelector("body").classList.add("loading");

  paramPost.value.rentStartTime = rentStartTime.value;
  paramPost.value.rentEndTime = rentEndTime.value;
  await actionPostMeeting();

  document.querySelector("body").classList.remove("loading");
  router.push({ name: "MeetingInsetList" });
};

const onInvalidSubmit = ({ values, errors, results }) => {
  const target = document.querySelector(".type_red");
  if (target) {
    const height = target.offsetTop - 16;
    window.scroll({
      top: height,
      behavior: "smooth",
    });
  }
};
</script>

<template>
  <div class="content_box">
    <UserInformation />
    <!-- <LightBox :lightBoxSwitch="remindLightBoxSwitch" :small="true">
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
    </LightBox> -->
    <p class="out_title">{{ title }}</p>

    <Form
      class="content_main"
      id="meeting_form"
      name="meeting_form"
      @submit="formSubmit"
      @invalid-submit="onInvalidSubmit"
      :validation-schema="schema"
      v-slot="{ errors }"
    >
      <div class="label_form">
        <!-- 開始租借 -->
        <div class="row_type">
          <div class="row_title d_rwd_none">*租借日期</div>
          <div class="row_content c3">
            <div
              class="text_box date"
              :class="{ type_red: errors.meetingStartDate }"
            >
              <label class="text_main has_date">
                <Field type="date" v-slot="{ field }" name="meetingStartDate">
                  <Datepicker
                    class="date_picker_fit"
                    :class="{ haveVal: orgStartDate }"
                    week-start="0"
                    locale="zh-TW"
                    v-model="orgStartDate"
                    v-bind="field"
                    autoApply
                    showNowButton
                    nowButtonLabel="TODAY"
                    hideOffsetDates
                    :minDate="new Date()"
                    :enableTimePicker="false"
                    :format="format"
                    @update:model-value="updateDropdown()"
                    @cleared="clearTime"
                  >
                    <template #input-icon>
                      <ShowSvg name="date2" />
                    </template>
                  </Datepicker>
                </Field>

                <b class="title" :class="{ focus: orgStartDate }">開始日期</b>
              </label>
              <span v-show="errors.meetingStartDate" class="remind_text">{{
                errors.meetingStartDate
              }}</span>
            </div>
          </div>
        </div>

        <!-- 結束租借 -->
        <div class="row_type">
          <div class="row_title d_rwd_none">*租借時間</div>
          <div class="row_content c3">
            <div
              class="text_box"
              :class="{
                type_red: errors.meetingStartTime,
                disabled: !orgStartDate,
              }"
            >
              <label class="text_main has_date">
                <NConfigProvider :theme-overrides="themeOverrides">
                  <Field type="time" name="meetingStartTime" v-slot="{ field }">
                    <NTimePicker
                      v-bind="field"
                      v-model:formatted-value="startTime"
                      value-format="HH:mm"
                      format="HH : mm"
                      placeholder=""
                      :minutes="mins"
                      @blur="blur"
                      @focus="focusStatus"
                      :actions="null"
                      :is-hour-disabled="startHourDisabled"
                      :is-minute-disabled="startMinDisabled"
                      :input-readonly="true"
                      @update:show="updateDropdown('start')"
                    >
                      <template #icon>
                        <ShowSvg name="clock-wide"></ShowSvg>
                      </template>
                    </NTimePicker>
                  </Field>
                </NConfigProvider>

                <b class="title" :class="{ focus: startTime }">開始時間</b>

                <span v-show="errors.meetingStartTime" class="remind_text">{{
                  errors.meetingStartTime
                }}</span>
              </label>
            </div>
            <div
              class="text_box"
              :class="{
                type_red: errors.meetingEndTime,
                disabled: !orgStartDate,
              }"
            >
              <label class="text_main has_date">
                <NConfigProvider :theme-overrides="themeOverrides">
                  <Field type="time" name="meetingEndTime" v-slot="{ field }">
                    <NTimePicker
                      v-bind="field"
                      v-model:formatted-value="endTime"
                      value-format="HH:mm"
                      format="HH : mm"
                      placeholder=""
                      :minutes="mins"
                      @blur="blur"
                      @focus="focusStatus"
                      :actions="null"
                      :is-hour-disabled="endHourDisabled"
                      :is-minute-disabled="endMinDisabled"
                      :input-readonly="true"
                      @update:show="updateDropdown('end')"
                    >
                      <template #icon>
                        <ShowSvg name="clock-wide"></ShowSvg>
                      </template>
                    </NTimePicker>
                  </Field>
                </NConfigProvider>

                <b class="title" :class="{ focus: endTime }">結束時間</b>

                <span v-show="errors.meetingEndTime" class="remind_text">{{
                  errors.meetingEndTime
                }}</span>
              </label>
            </div>
          </div>
        </div>

        <!-- 會議室 -->
        <div class="row_type">
          <div class="row_title d_rwd_none">會議室</div>
          <div class="row_content c3 break gap_small">
            <div
              class="select_box"
              :class="{
                type_red: errors.meetingRoomName,
                disabled: !startTime || !endTime,
              }"
            >
              <label class="select_main">
                <Field
                  as="select"
                  name="meetingRoomName"
                  required
                  v-model="paramPost.meetingRoomId"
                >
                  <option :value="null" selected disabled>
                    {{
                      dd_meetingRoom.infos.length > 0
                        ? "請選擇"
                        : "此時段無可用的會議室"
                    }}
                  </option>
                  <template
                    v-for="(item, id) in dd_meetingRoom.infos"
                    :key="item.value"
                  >
                    <!-- <option
                      :value="item.id"
                      :class="{
                        d_real_none:
                          userData.gender === 'M' && item.leaveType === '06',
                      }"
                    > -->
                    <option :value="item.value">
                      {{ item.text }}
                    </option>
                  </template>
                </Field>

                <b class="title">選擇會議室</b>
                <ShowSvg name="arrow_b" />
              </label>
              <span v-show="errors.meetingRoomName" class="remind_text">{{
                errors.meetingRoomName
              }}</span>
            </div>
          </div>
        </div>

        <!-- 租借目的 -->
        <!-- <div class="radio_box one_line">
          <b class="title">租借目的</b>
          <div class="radio_main flex_wrap">
            <label
              v-for="(data, id) in storeDropdown.resultSalaryType.infos"
              :key="id"
            >
              <input
                type="radio"
                :value="data.value"
                name="salaryType"
                v-model="store.employeeSalarySetParam.salaryType"
                @change="salaryTypeEvent(data.value, false)"
              />
              <b></b>
              {{ data.text }}
            </label>
          </div>
        </div> -->
        <div class="row_type radio_box">
          <div class="row_title">租借目的</div>
          <div class="row_content">
            <div class="radio_box">
              <div class="radio_main">
                <label v-for="(data, id) in dd_rentPurpose.infos" :key="id">
                  <input
                    type="radio"
                    :value="data.value"
                    name="rentPurpose"
                    v-model="paramPost.rentPurpose"
                  />
                  <b></b>
                  {{ data.text }}
                </label>
              </div>
            </div>
          </div>
        </div>

        <!-- 備註 -->
        <div class="row_type">
          <div class="row_title d_rwd_none">備註</div>

          <div class="row_content">
            <div class="textarea_box full">
              <label>
                <textarea
                  as="textarea"
                  cols="30"
                  rows="10"
                  v-model="paramPost.applyRemark"
                  maxlength="200"
                ></textarea>
                <b class="title">備註 </b>
                <span class="textCount">
                  {{ paramPost.applyRemark.length }} / 200
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </Form>

    <!-- <template
      v-if="pageName === 'MeetingView'"
    >
      <p class="out_title">簽核進度</p>
      <div class="flow_table_box">
        <table>
          <thead>
            <tr>
              <th class="status"></th>
              <th class="nowrap">簽核角色</th>
              <th class="nowrap">簽核者</th>
              <th class="tc">簽核時間</th>
              <th class="nowrap tc flow">簽核</th>
              <th v-if="hasRejectRemark">駁回原因</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(data, id) in store.resultWorkflowItemStep.infos"
              :key="id"
            >
              <td
                class="status"
                :class="
                  data.isApprove !== null
                    ? 'computed'
                    : store.resultWorkflowItemStep.infos[id - 1]?.isApprove ===
                      true
                    ? 'edit'
                    : 'none'
                "
                :data-id="id"
              >
                <b></b>
              </td>
              <td class="nowrap flow_role">{{ data.flowRoleName }}</td>
              <td class="nowrap workflow_role" :data-role="data.flowRoleName">
                {{ data.employeeName }}
              </td>
              <td class="tc" :class="data.workflowDate ? 'flow_time' : null">
                {{
                  data.workflowDate
                    ? dateFactory.dateFormatWithZero(
                        new Date(data.workflowDate)
                      )
                    : ""
                }}
                {{
                  data.workflowDate
                    ? dateFactory.timeFormatWithZeroDeleteSec(
                        new Date(data.workflowDate)
                      )
                    : ""
                }}
              </td>
              <td
                class="nowrap flow tc"
                :class="data.isApprove ? 'green' : 'red'"
              >
                <span>{{
                  data.isApprove
                    ? "同意"
                    : data.isApprove === false
                    ? "駁回"
                    : "尚未簽核"
                }}</span>
              </td>
              <td class="reason" v-if="hasRejectRemark">
                {{ data.rejectRemark }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template> -->

    <div class="btn_box jcc">
      <button
        type="submit"
        form="meeting_form"
        class="btn yellow img_w16 l_size"
        @click=""
      >
        <ShowSvg name="send" />送出申請
      </button>
      <!-- <button class="btn gray l_size" @click="resetData">
        <img src="@/assets/img/icon/restore.svg" />
        重設
      </button> -->
      <a href="javascript:;" class="btn gray l_size" @click="router.go(-1)">
        <img src="@/assets/img/icon/turn-back.svg" /> 返回列表</a
      >
    </div>
  </div>
</template>
