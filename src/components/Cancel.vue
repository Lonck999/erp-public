<script setup>
import ShowSvg from "@/components/ShowSvg.vue";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import { NTimePicker, NConfigProvider } from "naive-ui";
import {
  focusStatus,
  blur,
  mins,
  themeOverrides,
} from "@/assets/js/naiveTimePicker";
import { format } from "@/assets/js/common.js";
import { ref, watch } from "vue";
import dayjs from "dayjs";

const props = defineProps({
  startDate: {
    type: String,
  },
  endDate: {
    type: String,
  },
});

const emit = defineEmits(["emitPickTimes"]);

const remark = ref("");

const pickTimes = ref([
  {
    startDate: null,
    startTime: null,
    endDate: null,
    endTime: null,
  },
]);

const pickTimeRemind = ref([
  {
    startDateRemind: [],
    startTimeRemind: [],
    endDateRemind: [],
    endTimeRemind: [],
  },
]);

const pickEvents = {
  storeData: {},
  addTime: () => {
    // 新增註銷時間
    pickTimes.value.push({
      startDate: null,
      startTime: null,
      endDate: null,
      endTime: null,
    });
    pickTimeRemind.value.push({
      startDateRemind: [],
      startTimeRemind: [],
      endDateRemind: [],
      endTimeRemind: [],
    });
  },
  hourDisabled: (hour) =>
    // 只能選取假單上的時間
    hour < pickEvents.storeData.startHour ||
    hour > pickEvents.storeData.endHour,
  minDate: () =>
    // 只能選取範圍內的日期或是D+3
    pickEvents.shortDayjs(
      "isBefore",
      dayjs().subtract(3, "day").toDate(),
      pickEvents.storeData.startDate
    )
      ? pickEvents.storeData.startDate
      : dayjs().subtract(3, "day").toDate(),
  compareLimit: (compareA, compareB, compareC, situation, id) => {
    if ((compareA || compareC) && compareB) {
      switch (situation) {
        case "date":
          // 狀況1.開始日期比結束日期晚
          if (
            compareA &&
            compareC &&
            pickEvents.shortDayjs("isAfter", compareA, compareC)
          ) {
            pickTimeRemind.value[id].startDateRemind.push(1);
            pickTimeRemind.value[id].endDateRemind.push(1);
            break;
          } else {
            pickTimeRemind.value[id].startDateRemind = pickTimeRemind.value[
              id
            ].startDateRemind.filter((item) => item !== 1);
            pickTimeRemind.value[id].endDateRemind = pickTimeRemind.value[
              id
            ].endDateRemind.filter((item) => item !== 1);
          }
          break;
        case "time":
          const shortName = pickTimes.value[id];
          const shortStartHour = compareA
            ? parseInt(compareA.split(":")[0])
            : "";
          const shortEndHour = compareC ? parseInt(compareC.split(":")[0]) : "";
          const shortStartMin = compareA
            ? parseInt(compareA.split(":")[1])
            : "";
          const shortEndMin = compareC ? parseInt(compareC.split(":")[1]) : "";

          // 狀況2.開始時間超出申請時間
          if (shortStartMin >= 0) {
            if (
              (shortStartMin < parseInt(pickEvents.storeData.startMin) &&
                shortStartHour === parseInt(pickEvents.storeData.startHour)) ||
              (shortStartMin > parseInt(pickEvents.storeData.endMin) &&
                shortStartHour === parseInt(pickEvents.storeData.endHour))
            ) {
              pickTimeRemind.value[id].startTimeRemind.push(2);
            } else {
              pickTimeRemind.value[id].startTimeRemind = pickTimeRemind.value[
                id
              ].startTimeRemind.filter((item) => item !== 2);
            }
          } else {
            pickTimeRemind.value[id].startTimeRemind = pickTimeRemind.value[
              id
            ].startTimeRemind.filter((item) => item !== 2);
          }

          // 狀況2.結束時間超出申請時間
          if (shortEndMin >= 0) {
            if (
              (shortEndMin < parseInt(pickEvents.storeData.startMin) &&
                shortEndHour === parseInt(pickEvents.storeData.startHour)) ||
              (shortEndMin > parseInt(pickEvents.storeData.endMin) &&
                shortEndHour === parseInt(pickEvents.storeData.endHour))
            ) {
              pickTimeRemind.value[id].endTimeRemind.push(2);
            } else {
              pickTimeRemind.value[id].endTimeRemind = pickTimeRemind.value[
                id
              ].endTimeRemind.filter((item) => item !== 2);
            }
          } else {
            pickTimeRemind.value[id].endTimeRemind = pickTimeRemind.value[
              id
            ].endTimeRemind.filter((item) => item !== 2);
          }

          // 狀況1.開始時間比結束時間晚
          if (
            shortName.startDate &&
            shortName.endDate &&
            pickEvents.shortDayjs(
              "isSame",
              shortName.startDate,
              shortName.endDate
            )
          ) {
            if (shortStartHour && shortEndHour) {
              if (shortStartHour > shortEndHour) {
                pickTimeRemind.value[id].startTimeRemind.push(1);
                pickTimeRemind.value[id].endTimeRemind.push(1);
              } else if (
                shortStartHour === shortEndHour &&
                shortStartMin >= shortEndMin
              ) {
                pickTimeRemind.value[id].startTimeRemind.push(1);
                pickTimeRemind.value[id].endTimeRemind.push(1);
              } else {
                pickTimeRemind.value[id].startTimeRemind = pickTimeRemind.value[
                  id
                ].startTimeRemind.filter((item) => item !== 1);
                pickTimeRemind.value[id].endTimeRemind = pickTimeRemind.value[
                  id
                ].endTimeRemind.filter((item) => item !== 1);
              }
            }
          } else {
            pickTimeRemind.value[id].startTimeRemind = pickTimeRemind.value[
              id
            ].startTimeRemind.filter((item) => item !== 1);
            pickTimeRemind.value[id].endTimeRemind = pickTimeRemind.value[
              id
            ].endTimeRemind.filter((item) => item !== 1);
          }
          break;
        default:
          break;
      }
    }
  },
  shortDayjs: (situation, paramsA, paramsB) => {
    switch (situation) {
      case "isBefore":
        return dayjs(new Date(paramsA).toDateString()).isBefore(
          new Date(paramsB).toDateString()
        );
      case "isAfter":
        return dayjs(new Date(paramsA).toDateString()).isAfter(
          new Date(paramsB).toDateString()
        );
      case "isSame":
        return dayjs(new Date(paramsA).toDateString()).isSame(
          new Date(paramsB).toDateString()
        );
      case "isSameOrBefore":
        return dayjs(new Date(paramsA).toDateString()).isSameOrBefore(
          new Date(paramsB).toDateString()
        );
      case "isSameOrAfter":
        return dayjs(new Date(paramsA).toDateString()).isSameOrAfter(
          new Date(paramsB).toDateString()
        );
      default:
        break;
    }
  },
  remarkEmit: ()=>{
    emit("emitPickTimes",remark.value);
  }
};

watch(props, () => {
  pickEvents.storeData = {
    startDate: props.startDate?.split("T")[0],
    endDate: props.endDate?.split("T")[0],
    startHour: props.startDate?.split("T")[1].split(":")[0],
    endHour: props.endDate?.split("T")[1].split(":")[0],
    startMin: props.startDate?.split("T")[1].split(":")[1],
    endMin: props.endDate?.split("T")[1].split(":")[1],
  };
});

watch(
  pickTimes,
  () => {
    // for (let i in pickTimes.value) {
    //   const shortName = pickTimes.value[i];
    //   const shortStoreData = pickEvents.storeData;

    //   pickEvents.compareLimit(
    //     shortName.startDate,
    //     shortStoreData.startDate,
    //     shortName.endDate,
    //     "date",
    //     i
    //   );

    //   pickEvents.compareLimit(
    //     shortName.startTime,
    //     shortStoreData,
    //     shortName.endTime,
    //     "time",
    //     i
    //   );
    // }
    // emit("emitPickTimes", [
    //   pickTimes.value,
    //   pickTimeRemind.value,
    //   remark.value,
    // ]);
  },
  { deep: true }
);
</script>

<template>
  <div class="label_form">
    <!-- <div class="row_type">
      <div class="row_title">註銷時段</div>
      <div class="cancelBox">
        <template v-for="(data, id) in pickTimes" :key="id">
          <div class="list">
            <div class="row_content c3">
              <div
                class="text_box date"
                :class="{
                  type_red: pickTimeRemind[id]?.startDateRemind.length > 0,
                }"
              >
                <label class="text_main has_date">
                  <Datepicker
                    class="date_picker_fit"
                    :class="{ haveVal: data.startDate }"
                    week-start="0"
                    locale="zh-TW"
                    v-model="data.startDate"
                    autoApply
                    showNowButton
                    nowButtonLabel="TODAY"
                    hideOffsetDates
                    :enableTimePicker="false"
                    :format="format"
                    :minDate="pickEvents.minDate()"
                    :maxDate="pickEvents.storeData.endDate"
                  >
                    <template #input-icon>
                      <ShowSvg name="date2" />
                    </template>
                  </Datepicker>
                  <b class="title" :class="{ focus: data.startDate }"
                    >開始日期</b
                  >
                </label>
                <span
                  class="remind_text"
                  v-show="pickTimeRemind[id]?.startDateRemind[0] === 1"
                  >結束日期不得超過或等於開始日期</span
                >
              </div>

              <div
                class="text_box"
                :class="{
                  disabled: !data.startDate,
                  type_red: pickTimeRemind[id]?.startTimeRemind.length > 0,
                }"
              >
                <label class="text_main has_date">
                  <NConfigProvider :theme-overrides="themeOverrides">
                    <NTimePicker
                      v-model:formatted-value="data.startTime"
                      value-format="HH : mm"
                      format="HH : mm"
                      placeholder=""
                      :minutes="mins"
                      @blur="blur"
                      @focus="focusStatus"
                      :actions="null"
                      :input-readonly="true"
                      :is-hour-disabled="pickEvents.hourDisabled"
                    >
                      <template #icon>
                        <ShowSvg name="clock-wide"></ShowSvg>
                      </template>
                    </NTimePicker>
                  </NConfigProvider>
                  <b class="title" :class="{ focus: data.startTime }"
                    >開始時間</b
                  >
                </label>
                <span
                  class="remind_text"
                  v-show="pickTimeRemind[id]?.startTimeRemind[0] === 1"
                  >結束時間不得超過或等於開始時間</span
                >
                <span
                  class="remind_text"
                  v-show="pickTimeRemind[id]?.startTimeRemind[0] === 2"
                  >註銷時間不得超過申請時間</span
                >
              </div>
            </div>
            <div class="row_content c3">
              <div
                class="text_box date"
                :class="{
                  type_red:
                    pickTimeRemind[id]?.endDateRemind.length > 0 &&
                    pickTimeRemind[id]?.endDateRemind[0] !== 0,
                }"
              >
                <label class="text_main has_date">
                  <Datepicker
                    class="date_picker_fit"
                    :class="{ haveVal: data.endDate }"
                    week-start="0"
                    locale="zh-TW"
                    v-model="data.endDate"
                    autoApply
                    showNowButton
                    nowButtonLabel="TODAY"
                    hideOffsetDates
                    :enableTimePicker="false"
                    :format="format"
                    :minDate="pickEvents.minDate()"
                    :maxDate="pickEvents.storeData.endDate"
                  >
                    <template #input-icon>
                      <ShowSvg name="date2" />
                    </template>
                  </Datepicker>
                  <b class="title" :class="{ focus: data.endDate }">結束日期</b>
                </label>
                <span
                  class="remind_text"
                  v-show="pickTimeRemind[id]?.endDateRemind[0] === 1"
                  >結束日期不能超過或等於開始日期</span
                >
              </div>

              <div
                class="text_box"
                :class="{
                  disabled: !data.endDate,
                  type_red:
                    pickTimeRemind[id]?.endTimeRemind.length > 0 &&
                    pickTimeRemind[id]?.endTimeRemind[0] !== 0,
                }"
              >
                <label class="text_main has_date">
                  <NConfigProvider :theme-overrides="themeOverrides">
                    <NTimePicker
                      v-model:formatted-value="data.endTime"
                      value-format="HH : mm"
                      format="HH : mm"
                      placeholder=""
                      :minutes="mins"
                      @blur="blur"
                      @focus="focusStatus"
                      :actions="null"
                      :input-readonly="true"
                      :is-hour-disabled="pickEvents.hourDisabled"
                    >
                      <template #icon>
                        <ShowSvg name="clock-wide"></ShowSvg>
                      </template>
                    </NTimePicker>
                  </NConfigProvider>
                  <b class="title" :class="{ focus: data.endTime }">結束時間</b>
                </label>
                <span
                  class="remind_text"
                  v-show="pickTimeRemind[id]?.endTimeRemind[0] === 1"
                  >結束時間不能超過或等於開始時間</span
                >
                <span
                  class="remind_text"
                  v-show="pickTimeRemind[id]?.endTimeRemind[0] === 2"
                  >結束時間不能超過申請時間</span
                >
              </div>
            </div>
          </div>
        </template>
        <a
          href="javascript:;"
          class="c_main linkuse"
          @click="pickEvents.addTime"
          >+ 新增註銷時段</a
        >
      </div>
    </div> -->
    <div class="row_type">
      <div class="row_title d_rwd_none">註銷原因</div>

      <div class="row_content">
        <div class="textarea_box full">
          <label>
            <textarea
              as="textarea"
              cols="30"
              rows="10"
              v-model="remark"
              maxlength="200"
              @input="pickEvents.remarkEmit"
            ></textarea>
            <b class="title">註銷原因</b>
            <span class="textCount"> {{ remark.length }} / 200 </span>
          </label>
        </div>
      </div>
    </div>
  </div>
</template>
