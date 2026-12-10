<template>
  <!-- 送出結果 -->
  <LightBox :lightBoxSwitch="lightBoxSwitch" :small="true" class="clock_jump">
    <div class="light_remind_text normal">
      <p v-if="stop">
        <img src="@/assets/img/icon/warning.svg" />
      </p>
      <p v-else>
        <img src="@/assets/img/icon/check-mark.svg" />
      </p>

      <p v-if="stop">{{ statusText }}</p>
      <p v-else>外出申請成功</p>
    </div>

    <div class="btn_box jcc">
      <a v-if="stop" href="javascript:;" class="btn deep l_size long_size" @click="closeJump">
        關閉
      </a>

      <Router-link v-else to="/BusinessTripList" class="btn deep l_size long_size">
        返回外出申請列表
      </Router-link>
    </div>
  </LightBox>

  <!-- 無打卡規則 -->
  <LightBox :lightBoxSwitch="routerLink.switch" :small="true">
    <div class="light_remind_text normal">
      <img src="@/assets/img/icon/warning.svg" />
      <p>查無打卡規則，請先新增</p>
    </div>

    <div class="btn_box jcc">
      <Router-link :to="{ name: routerLink.permission ? 'CheckInList' : 'Index' }" class="btn deep l_size long_size">
        {{ routerLink.permission ? "前往打卡規則管理" : "返回首頁" }}
      </Router-link>
    </div>
  </LightBox>

  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>

    <div class="content_main">
      <Form id="GoOutForm" name="GoOutForm" :validation-schema="schema" @submit="onSubmit"
        @invalid-submit="onInvalidSubmit" v-slot="{ errors }">
        <div class="label_form">
          <!-- 外出開始時間 -->
          <div class="row_type">
            <div class="row_title d_rwd_none">*開始時間</div>

            <div class="row_content c3">
              <div class="text_box has_icon date" :class="{ type_red: errors.goOutDateStart }">
                <label class="text_main">
                  <Field type="date" name="goOutDateStart" v-model="goOut.dateStart" v-slot="{ field }">
                    <Datepicker class="date_picker_fit" :class="{ haveVal: goOut.dateStart }" week-start="0"
                      locale="zh-TW" hideOffsetDates autoApply showNowButton nowButtonLabel="TODAY" :clearable="true"
                      :enableTimePicker="false" :format="format" v-model="goOut.dateStart" v-bind="field"
                      @update:model-value="timeChange(goOut)">
                      <template #input-icon>
                        <ShowSvg name="date"></ShowSvg>
                      </template>
                    </Datepicker>
                  </Field>

                  <b class="title" :class="{ focus: goOut.dateStart }">*開始日期</b>
                </label>

                <span class="remind_text" v-show="errors.goOutDateStart">
                  {{ errors.goOutDateStart }}
                </span>
              </div>

              <div class="text_box" :class="{
                type_red: errors.goOutTimeStart,
                disabled: !goOut.dateStart,
              }">
                <label class="text_main has_date">
                  <NConfigProvider :theme-overrides="themeOverrides">
                    <Field type="time" name="goOutTimeStart" v-slot="{ field }">
                      <NTimePicker v-model:formatted-value="goOut.timeStart" value-format="HH : mm" format="HH : mm"
                        placeholder="" :minutes="mins" :actions="null" :input-readonly="true"
                        :is-hour-disabled="goOut.timeStartHourDisabled" :is-minute-disabled="goOut.timeStartMinDisabled"
                        @blur="blurTest" @focus="focusStatus" v-bind="field">
                        <template #icon>
                          <ShowSvg name="clock-wide"></ShowSvg>
                        </template>
                      </NTimePicker>
                    </Field>
                  </NConfigProvider>

                  <span class="remind_text" v-show="errors.goOutTimeStart">
                    {{ errors.goOutTimeStart }}
                  </span>

                  <b class="title" :class="{ focus: goOut.timeStart }">*開始時間</b>
                </label>
              </div>
            </div>
          </div>

          <!-- 外出結束時間 -->
          <div class="row_type">
            <div class="row_title d_rwd_none">*結束時間</div>

            <div class="row_content c3">
              <div class="text_box has_icon date" :class="{ type_red: errors.goOutDateEnd }">
                <label class="text_main">
                  <Field type="date" name="goOutDateEnd" v-model="goOut.dateEnd" v-slot="{ field }">
                    <Datepicker class="date_picker_fit" :class="{ haveVal: goOut.dateEnd }" week-start="0"
                      locale="zh-TW" hideOffsetDates autoApply showNowButton nowButtonLabel="TODAY" :clearable="true"
                      :enableTimePicker="false" :format="format" :minDate="goOut.dateStart" v-model="goOut.dateEnd"
                      v-bind="field" @update:model-value="timeChange(goOut)">
                      <template #input-icon>
                        <ShowSvg name="date"></ShowSvg>
                      </template>
                    </Datepicker>
                  </Field>

                  <b class="title" :class="{ focus: goOut.dateEnd }">*結束日期</b>
                </label>

                <span class="remind_text" v-show="errors.goOutDateEnd">
                  {{ errors.goOutDateEnd }}
                </span>
              </div>

              <div class="text_box" :class="{
                type_red: errors.goOutTimeEnd,
                disabled: !goOut.dateEnd,
              }">
                <label class="text_main has_date">
                  <NConfigProvider :theme-overrides="themeOverrides">
                    <Field type="time" name="goOutTimeEnd" v-slot="{ field }">
                      <NTimePicker v-model:formatted-value="goOut.timeEnd" value-format="HH : mm" format="HH : mm"
                        placeholder="" :minutes="mins" :actions="null" :input-readonly="true"
                        :is-hour-disabled="goOut.timeEndHourDisabled" :is-minute-disabled="goOut.timeEndMinDisabled"
                        @blur="blurTest" @focus="focusStatus" v-bind="field">
                        <template #icon>
                          <ShowSvg name="clock-wide"></ShowSvg>
                        </template>
                      </NTimePicker>
                    </Field>
                  </NConfigProvider>

                  <span class="remind_text" v-show="errors.goOutTimeEnd">
                    {{ errors.goOutTimeEnd }}
                  </span>

                  <b class="title" :class="{ focus: goOut.timeEnd }">*結束時間</b>
                </label>
              </div>
            </div>
          </div>

          <!-- 打卡 -->
          <div class="row_type">
            <div class="row_title">打卡</div>

            <div class="row_content">
              <div class="radio_box">
                <div class="radio_main" :class="{ disabled: storeClock?.data_historyTime?.info?.isFreeClock }">
                  <label>
                    <input type="radio" :value="false" required v-model="store.postGoOutDataBox.isFreeClock" />
                    <b></b>
                    是
                  </label>

                  <label>
                    <input type="radio" :value="true" required v-model="store.postGoOutDataBox.isFreeClock" @click="
                      formLimit(1);
                    store.getPostGoOutDataBox.clocktimeId =
                      storeClock.param_historyTime.clocktimeId;
                    " />
                    <b></b>
                    否
                  </label>
                </div>
              </div>
            </div>
          </div>

          <!-- 是否借車 -->
          <div class="row_type">
            <div class="row_title">是否借車</div>

            <div class="row_content">
              <div class="radio_box">
                <div class="radio_main">
                  <label>
                    <input type="radio" :value="true" required v-model="isRentCar" />
                    <b></b>
                    是
                  </label>

                  <label>
                    <input type="radio" :value="false" required v-model="isRentCar" />
                    <b></b>
                    否
                  </label>
                </div>
              </div>
            </div>
          </div>

          <!-- 借車相關 -->
          <template v-if="isRentCar">
            <!-- 借車開始時間 -->
            <div class="row_type">
              <div class="row_title d_rwd_none d_flex jcfe tl">
                *<span>借車 <br />開始時間</span>
              </div>

              <div class="row_content c3">
                <div class="text_box has_icon date" :class="{ type_red: errors.carRentDateStart }">
                  <label class="text_main">
                    <Field type="date" name="carRentDateStart" v-model="carRent.dateStart" v-slot="{ field }">
                      <Datepicker class="date_picker_fit" :class="{ haveVal: carRent.dateStart }" week-start="0"
                        locale="zh-TW" hideOffsetDates autoApply showNowButton nowButtonLabel="TODAY" :clearable="true"
                        :enableTimePicker="false" :format="format" v-model="carRent.dateStart" v-bind="field"
                        @update:model-value="timeChange(carRent)">
                        <template #input-icon>
                          <ShowSvg name="date"></ShowSvg>
                        </template>
                      </Datepicker>
                    </Field>

                    <b class="title" :class="{ focus: carRent.dateStart }">*開始日期</b>
                  </label>

                  <span class="remind_text" v-show="errors.carRentDateStart">
                    {{ errors.carRentDateStart }}
                  </span>
                </div>

                <div class="text_box" :class="{
                  type_red: errors.carRentTimeStart,
                  disabled: !carRent.dateStart,
                }">
                  <label class="text_main has_date">
                    <NConfigProvider :theme-overrides="themeOverrides">
                      <Field type="time" name="carRentTimeStart" v-slot="{ field }">
                        <NTimePicker v-model:formatted-value="carRent.timeStart" value-format="HH : mm" format="HH : mm"
                          placeholder="" :minutes="mins" :actions="null" :input-readonly="true"
                          :is-hour-disabled="carRent.timeStartHourDisabled"
                          :is-minute-disabled="carRent.timeStartMinDisabled" @blur="blurTest" @focus="focusStatus"
                          @update:show="updateDropdown" v-bind="field">
                          <template #icon>
                            <ShowSvg name="clock-wide"></ShowSvg>
                          </template>
                        </NTimePicker>
                      </Field>
                    </NConfigProvider>

                    <span class="remind_text" v-show="errors.carRentTimeStart">
                      {{ errors.carRentTimeStart }}
                    </span>

                    <b class="title" :class="{ focus: carRent.timeStart }">*開始時間</b>
                  </label>
                </div>
              </div>
            </div>

            <!-- 借車結束時間 -->
            <div class="row_type">
              <div class="row_title d_rwd_none d_flex jcfe tl">
                *<span>借車 <br />結束時間</span>
              </div>

              <div class="row_content c3">
                <div class="text_box has_icon date" :class="{ type_red: errors.carRentDateEnd }">
                  <label class="text_main">
                    <Field type="date" name="carRentDateEnd" v-model="carRent.dateEnd" v-slot="{ field }">
                      <Datepicker class="date_picker_fit" :class="{ haveVal: carRent.dateEnd }" week-start="0"
                        locale="zh-TW" hideOffsetDates autoApply showNowButton nowButtonLabel="TODAY" :clearable="true"
                        :enableTimePicker="false" :format="format" :minDate="carRent.dateStart"
                        v-model="carRent.dateEnd" v-bind="field" @update:model-value="timeChange(carRent)">
                        <template #input-icon>
                          <ShowSvg name="date"></ShowSvg>
                        </template>
                      </Datepicker>
                    </Field>

                    <b class="title" :class="{ focus: carRent.dateEnd }">*結束日期</b>
                  </label>

                  <span class="remind_text" v-show="errors.carRentDateEnd">
                    {{ errors.carRentDateEnd }}
                  </span>
                </div>

                <div class="text_box" :class="{
                  type_red: errors.carRentTimeEnd,
                  disabled: !carRent.dateEnd,
                }">
                  <label class="text_main has_date">
                    <NConfigProvider :theme-overrides="themeOverrides">
                      <Field type="time" name="carRentTimeEnd" v-slot="{ field }">
                        <NTimePicker v-model:formatted-value="carRent.timeEnd" value-format="HH : mm" format="HH : mm"
                          placeholder="" :minutes="mins" :actions="null" :input-readonly="true"
                          :is-hour-disabled="carRent.timeEndHourDisabled"
                          :is-minute-disabled="carRent.timeEndMinDisabled" @blur="blurTest" @focus="focusStatus"
                          @update:show="updateDropdown" v-bind="field">
                          <template #icon>
                            <ShowSvg name="clock-wide"></ShowSvg>
                          </template>
                        </NTimePicker>
                      </Field>
                    </NConfigProvider>

                    <span class="remind_text" v-show="errors.carRentTimeEnd">
                      {{ errors.carRentTimeEnd }}
                    </span>

                    <b class="title" :class="{ focus: carRent.timeEnd }">*結束時間</b>
                  </label>
                </div>
              </div>
            </div>

            <!-- 同車人員 -->
            <div class="row_type">
              <div class="row_title d_rwd_none">同車人員</div>

              <div class="row_content break" :class="{
                stop_event: !carRent.startDateTime || !carRent.endDateTime,
              }">
                <FieldArray name="passenger" v-slot="{ push, remove }">
                  <template v-for="(pass, index) in seqFellowPassengers" :key="index">
                    <div class="select_box right_icon" :class="{ type_red: errors[`passenger[${index}]`] }">
                      <label class="select_main" :class="{ disabled: !carRent.startDateTime || !carRent.endDateTime }">
                        <Field as="select" :name="`passenger[${index}]`" v-model="seqFellowPassengers[index]">
                          <option value="">請選擇</option>
                          <option v-for="people in getPassengerOptions(index)" :key="people.value"
                            :value="people.value">
                            {{ people.text }}
                          </option>
                        </Field>

                        <b class="title">同車人員{{ index + 1 }}</b>
                        <ShowSvg name="arrow_b"></ShowSvg>
                      </label>

                      <span v-show="errors[`passenger[${index}]`]" class="remind_text">
                        {{ errors[`passenger[${index}]`] }}
                      </span>

                      <a v-if="seqFellowPassengers.length > 1" href="javascript:;" class="icon"
                        @click="removePassenger(index, remove)">
                        <ShowSvg name="remove"></ShowSvg>
                      </a>
                    </div>
                  </template>

                  <!-- 沒有人可選時自動隱藏新增按鈕 -->
                  <a v-if="canAddPassenger" href="javascript:;" class="c_main" @click="addPassenger(push)">
                    +新增
                  </a>
                </FieldArray>
              </div>
            </div>
          </template>

          <!-- 上班時段 -->
          <div class="row_type">
            <div class="row_title d_rwd_none">*上班時段</div>

            <div class="row_content">
              <div class="select_box" :class="{ type_red: errors.clocktimeId }">
                <label class="select_main">
                  <Field required as="select" name="clocktimeId" v-model="store.getPostGoOutDataBox.clocktimeId">
                    <template v-for="(item, index) in dropdowns.resultDropdownClocktime.infos" :key="index">
                      <option :value="item.value">{{ item.text }}</option>
                    </template>
                  </Field>

                  <b class="title">*上班時段</b>
                  <ShowSvg name="arrow_b"></ShowSvg>
                </label>

                <span class="remind_text" v-show="errors.clocktimeId">
                  {{ errors.clocktimeId }}
                </span>
              </div>
            </div>
          </div>

          <!-- 外出地點 -->
          <div class="row_type" v-if="store.postGoOutDataBox.isFreeClock === false">
            <div class="row_title">*外出地點</div>

            <div class="row_content">
              <div class="box">
                <div class="radio_box">
                  <div class="radio_main">
                    <label>
                      <input type="radio" :value="true" required v-model="store.postGoOutDataBox.isClockAnywhere"
                        @change="formLimit(1)" />
                      <b></b>
                      任意地點
                    </label>

                    <label>
                      <input type="radio" :value="false" required v-model="store.postGoOutDataBox.isClockAnywhere" />
                      <b></b>
                      定位地點
                    </label>
                  </div>
                </div>

                <div class="address_box" v-if="store.postGoOutDataBox.isClockAnywhere === false">
                  <div class="select_box sort_show" :class="{ type_red: errors.goOutCityId }">
                    <label class="select_main">
                      <Field required as="select" name="goOutCityId" v-model="store.getPostGoOutDataBox.goOutCityId"
                        @change="cityChange">
                        <template v-for="(city, index) in dropdowns.resultDropdownCity.infos" :key="city.value">
                          <option :value="city.value">{{ city.text }}</option>
                        </template>
                      </Field>

                      <b class="title">*縣市</b>
                      <ShowSvg name="arrow_b"></ShowSvg>
                    </label>

                    <span class="remind_text" v-show="errors.goOutCityId">
                      {{ errors.goOutCityId }}
                    </span>
                  </div>

                  <div class="select_box sort_show" :class="{ type_red: errors.goOutTownId }">
                    <label class="select_main">
                      <Field required as="select" name="goOutTownId" v-model="store.getPostGoOutDataBox.goOutTownId">
                        <template v-for="(town, index) in dropdowns.resultDropdownTown.infos" :key="town.value">
                          <option :value="town.value">{{ town.text }}</option>
                        </template>
                      </Field>

                      <b class="title">*鄉鎮</b>
                      <ShowSvg name="arrow_b"></ShowSvg>
                    </label>

                    <span class="remind_text" v-show="errors.goOutTownId">
                      {{ errors.goOutTownId }}
                    </span>
                  </div>

                  <div class="text_box" :class="{ type_red: errors.goOutAddress }">
                    <label class="text_main">
                      <Field name="goOutAddress" type="text" required
                        v-model="store.getPostGoOutDataBox.goOutAddress" />
                      <b class="title">*地址</b>
                    </label>

                    <span class="remind_text" v-show="errors.goOutAddress">
                      {{ errors.goOutAddress }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- GPS 打卡誤差 -->
          <div class="row_type" v-if="
            store.postGoOutDataBox.isFreeClock === false &&
            store.postGoOutDataBox.isClockAnywhere === false
          ">
            <div class="row_title d_rwd_none">*GPS打卡誤差值(公尺)</div>

            <div class="row_content">
              <div class="text_box" :class="{
                type_red: errors.allowableMeter,
                disabled: store.postGoOutDataBox.isFreeClock,
              }">
                <label class="text_main">
                  <Field name="allowableMeter" type="number" required
                    v-model.number="store.getPostGoOutDataBox.allowableMeter" />
                  <b class="title">*GPS打卡誤差值(公尺)</b>
                </label>

                <span class="remind_text" v-show="errors.allowableMeter">
                  {{ errors.allowableMeter }}
                </span>
              </div>
            </div>
          </div>

          <!-- 申請說明 -->
          <div class="row_type">
            <div class="row_title asfs d_rwd_none">*申請說明</div>

            <div class="row_content">
              <div class="textarea_box full" :class="{ type_red: errors.compensateText }">
                <label>
                  <Field as="textarea" name="compensateText" cols="30" rows="10"
                    v-model="store.getPostGoOutDataBox.goOutRemark" />
                  <b class="title">申請說明</b>
                </label>

                <span class="remind_text" v-show="errors.compensateText">
                  {{ errors.compensateText }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Form>
    </div>

    <div class="btn_box jcc">
      <button type="submit" class="btn yellow img_w16 l_size use_svg" form="GoOutForm">
        <ShowSvg name="send"></ShowSvg>
        送出申請
      </button>

      <Router-link :to="{ name: 'BusinessTripList' }" class="btn gray img_w16 l_size use_svg">
        <ShowSvg name="back"></ShowSvg>
        返回列表
      </Router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { onBeforeRouteLeave } from "vue-router";

import UserInformation from "@/components/UserInformation.vue";
import ShowSvg from "@/components/ShowSvg.vue";
import LightBox from "@/components/LightBox.vue";

import { useStoreGoOut } from "@/store/BusinessTrip";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreCheckIn } from "@/store/checkIn";

import { routeInfo } from "@/assets/js/common";
import { format, resetEvent } from "@/assets/js/common.js";

import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";
import { NTimePicker, NConfigProvider } from "naive-ui";

import dayjs from "dayjs";
import { Form, Field, FieldArray } from "vee-validate";
import * as Yup from "yup";

defineProps({
  title: String,
});

const store = useStoreGoOut();
const storeClock = useStoreCheckIn();
const dropdowns = useStoreDropdowns();

const mins = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
const isRentCar = ref(false);

// 使用者資訊
const erpUserInfo = ref(JSON.parse(localStorage.getItem("erpUserInfo")) || {});

// 彈跳視窗狀態
const lightBoxSwitch = ref(false);
const stop = ref(false);
const statusText = ref("");

// 無打卡規則視窗
const routerLink = ref({
  switch: false,
  permission: false,
});

// 同車人員欄位
const seqFellowPassengers = ref([""]);

// 借車時間是否已自動帶入過一次
const carRentTimeIsAssign = ref(false);

// 外出時間
const goOut = ref({
  dateStart: null,
  timeStart: null,
  dateEnd: null,
  timeEnd: null,

  startDateTime: computed(() => {
    if (goOut.value.dateStart && goOut.value.timeStart) {
      return `${dayjs(goOut.value.dateStart).format("YYYY/MM/DD")} ${normalizeTimeString(goOut.value.timeStart)}`;
    }
    return null;
  }),

  endDateTime: computed(() => {
    if (goOut.value.dateEnd && goOut.value.timeEnd) {
      return `${dayjs(goOut.value.dateEnd).format("YYYY/MM/DD")} ${normalizeTimeString(goOut.value.timeEnd)}`;
    }
    return null;
  }),

  timeStartHourDisabled: (hour) => {
    if (dayjs(goOut.value.dateStart).isSame(dayjs(goOut.value.dateEnd), "day")) {
      if (goOut.value.timeEnd) {
        return hour > getHour(goOut.value.timeEnd);
      }
    }
    return false;
  },

  timeStartMinDisabled: (min, selectedHour) => {
    if (dayjs(goOut.value.dateStart).isSame(dayjs(goOut.value.dateEnd), "day")) {
      if (selectedHour === getHour(goOut.value.timeEnd)) {
        return min >= getMinute(goOut.value.timeEnd);
      }
    }
    return false;
  },

  timeEndHourDisabled: (hour) => {
    if (dayjs(goOut.value.dateStart).isSame(dayjs(goOut.value.dateEnd), "day")) {
      if (goOut.value.timeStart) {
        return hour < getHour(goOut.value.timeStart);
      }
    }
    return false;
  },

  timeEndMinDisabled: (min, selectedHour) => {
    if (dayjs(goOut.value.dateStart).isSame(dayjs(goOut.value.dateEnd), "day")) {
      if (selectedHour === getHour(goOut.value.timeStart)) {
        return min <= getMinute(goOut.value.timeStart);
      }
    }
    return false;
  },
});

// 借車時間
const carRent = ref({
  dateStart: null,
  timeStart: null,
  dateEnd: null,
  timeEnd: null,

  startDateTime: computed(() => {
    if (carRent.value.dateStart && carRent.value.timeStart) {
      return `${dayjs(carRent.value.dateStart).format("YYYY/MM/DD")} ${normalizeTimeString(carRent.value.timeStart)}`;
    }
    return null;
  }),

  endDateTime: computed(() => {
    if (carRent.value.dateEnd && carRent.value.timeEnd) {
      return `${dayjs(carRent.value.dateEnd).format("YYYY/MM/DD")} ${normalizeTimeString(carRent.value.timeEnd)}`;
    }
    return null;
  }),

  timeStartHourDisabled: (hour) => {
    if (dayjs(carRent.value.dateStart).isSame(dayjs(carRent.value.dateEnd), "day")) {
      if (carRent.value.timeEnd) {
        return hour > getHour(carRent.value.timeEnd);
      }
    }
    return false;
  },

  timeStartMinDisabled: (min, selectedHour) => {
    if (dayjs(carRent.value.dateStart).isSame(dayjs(carRent.value.dateEnd), "day")) {
      if (selectedHour === getHour(carRent.value.timeEnd)) {
        return min >= getMinute(carRent.value.timeEnd);
      }
    }
    return false;
  },

  timeEndHourDisabled: (hour) => {
    if (dayjs(carRent.value.dateStart).isSame(dayjs(carRent.value.dateEnd), "day")) {
      if (carRent.value.timeStart) {
        return hour < getHour(carRent.value.timeStart);
      }
    }
    return false;
  },

  timeEndMinDisabled: (min, selectedHour) => {
    if (dayjs(carRent.value.dateStart).isSame(dayjs(carRent.value.dateEnd), "day")) {
      if (selectedHour === getHour(carRent.value.timeStart)) {
        return min <= getMinute(carRent.value.timeStart);
      }
    }
    return false;
  },
});

// naive-ui 主題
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
    caretColor: "#18bfbf",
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

// -------------------------
// 工具函式
// -------------------------

// 把 "08 : 30" 統一轉成 "08:30"
function normalizeTimeString(time) {
  if (!time) return "";
  return time.split(":").map((item) => item.trim()).join(":");
}

function getHour(time) {
  if (!time) return null;
  return Number(normalizeTimeString(time).split(":")[0]);
}

function getMinute(time) {
  if (!time) return null;
  return Number(normalizeTimeString(time).split(":")[1]);
}

function timeToMinutes(time) {
  if (!time) return null;
  return getHour(time) * 60 + getMinute(time);
}

function setBodyLoading(status) {
  const body = document.querySelector("body");
  if (!body) return;

  if (status) {
    body.classList.add("loading");
  } else {
    body.classList.remove("loading");
  }
}

function resetCarRentFields() {
  carRent.value.dateStart = null;
  carRent.value.timeStart = null;
  carRent.value.dateEnd = null;
  carRent.value.timeEnd = null;

  seqFellowPassengers.value = [""];
  carRentTimeIsAssign.value = false;
}

function resetRentCarPostData() {
  store.postGoOutDataBox.rentCarStartTime = "";
  store.postGoOutDataBox.rentCarEndTime = "";
  store.postGoOutDataBox.employeeIds = null;
}

// -------------------------
// 同車人員
// -------------------------

// 排除自己
const dropdownFellowPassengers = computed(() => {
  return dropdowns.resultDropdownFellowPassengers.filter(
    (item) => item.value !== erpUserInfo.value.employeeId
  );
});

// 目前已選的人數（不包含空值）
const selectedPassengerCount = computed(() => {
  return seqFellowPassengers.value.filter(
    (item) => item !== "" && item !== null && item !== undefined
  ).length;
});

// 是否還能新增同車人員欄位
const canAddPassenger = computed(() => {
  if (!carRent.value.startDateTime || !carRent.value.endDateTime) return false;
  const maxPassengerCount = dropdownFellowPassengers.value.length;
  if (maxPassengerCount <= 0) return false;
  return seqFellowPassengers.value.length < maxPassengerCount;
});

// 取得單一欄位的可選名單
const getPassengerOptions = (currentIndex) => {
  const selectedValues = seqFellowPassengers.value.filter(
    (item, index) =>
      index !== currentIndex &&
      item !== "" &&
      item !== null &&
      item !== undefined
  );

  return dropdownFellowPassengers.value.filter((person) => {
    return (
      person.value === seqFellowPassengers.value[currentIndex] ||
      !selectedValues.includes(person.value)
    );
  });
};

// 新增欄位
const addPassenger = (push) => {
  if (!canAddPassenger.value) return;

  seqFellowPassengers.value.push(null);
  push(null);
};

// 刪除欄位
const removePassenger = (index, remove) => {
  seqFellowPassengers.value.splice(index, 1);
  remove(index);
};

// -------------------------
// 時間變更處理
// -------------------------

const timeChange = async (type) => {
  // 沒日期就清空時間
  if (!type.dateStart) {
    type.timeStart = null;
  }

  if (!type.dateEnd) {
    type.timeEnd = null;
  }

  // 有開始、結束日期時才做進一步檢查
  if (type.dateStart && type.dateEnd) {
    // 開始日期 > 結束日期，就清空結束
    if (dayjs(type.dateStart).isAfter(dayjs(type.dateEnd), "day")) {
      type.dateEnd = null;
      type.timeEnd = null;
    }

    // 同一天時，開始時間不可 >= 結束時間
    if (type.timeStart && type.timeEnd) {
      if (dayjs(type.dateStart).isSame(dayjs(type.dateEnd), "day")) {
        const startMinutes = timeToMinutes(type.timeStart);
        const endMinutes = timeToMinutes(type.timeEnd);

        if (startMinutes >= endMinutes) {
          type.timeEnd = null;
        }
      }
    }
  }

  // 借車時間變更時要更新車輛可選清單
  await updateDropdown();
};

// 更新可借車輛清單
const updateDropdown = async () => {
  if (
    !carRent.value.dateStart ||
    !carRent.value.dateEnd ||
    !carRent.value.timeStart ||
    !carRent.value.timeEnd
  ) {
    return;
  }

  setBodyLoading(true);

  try {
    const params = {
      startTime: `${dayjs(carRent.value.dateStart).format("YYYY-MM-DD")} ${normalizeTimeString(carRent.value.timeStart)}`,
      endTime: `${dayjs(carRent.value.dateEnd).format("YYYY-MM-DD")} ${normalizeTimeString(carRent.value.timeEnd)}`,
      isRentCar: true,
    };

    await dropdowns.getDropdownCar(params);
  } finally {
    setBodyLoading(false);
  }
};

// -------------------------
// watch
// -------------------------

// 外出時間完整後，自動帶入借車時間（只帶一次）
watch(
  () => [
    goOut.value.dateStart,
    goOut.value.timeStart,
    goOut.value.dateEnd,
    goOut.value.timeEnd,
    isRentCar.value,
  ],
  async () => {
    if (
      !goOut.value.startDateTime ||
      !goOut.value.endDateTime ||
      !isRentCar.value ||
      carRentTimeIsAssign.value
    ) {
      return;
    }

    // 若借車時間已有值，就不覆蓋
    if (carRent.value.startDateTime || carRent.value.endDateTime) {
      return;
    }

    if (
      dayjs(goOut.value.endDateTime).isAfter(
        dayjs(goOut.value.startDateTime),
        "minute"
      )
    ) {
      carRent.value.dateStart = goOut.value.dateStart;
      carRent.value.dateEnd = goOut.value.dateEnd;
      carRent.value.timeStart = goOut.value.timeStart;
      carRent.value.timeEnd = goOut.value.timeEnd;
      carRentTimeIsAssign.value = true;

      await updateDropdown();
    }
  }
);

// 借車切換成否時，重置借車資料
watch(isRentCar, (val) => {
  if (!val) {
    resetCarRentFields();
    resetRentCarPostData();
  }
});

// 借車時間改變時，更新同車人員下拉選單
watch(
  () => [carRent.value.startDateTime, carRent.value.endDateTime],
  async ([startDateTime, endDateTime]) => {
    if (!startDateTime || !endDateTime) {
      seqFellowPassengers.value = [""];
      return;
    }

    // 借車時間一變動，就先重置已選同車人員
    seqFellowPassengers.value = [""];

    await dropdowns.actionGetDropdownFellowPassengersAsync({
      searchDateStart: startDateTime,
      searchDateEnd: endDateTime,
    });
  }
);

// -------------------------
// 路由離開
// -------------------------

onBeforeRouteLeave(async (to) => {
  const whitelist = [
    "BusinessTripList",
    "BusinessTripAdd",
    "BusinessTripView",
    "BusinessTripCancel",
  ];

  if (whitelist.indexOf(to.name) === -1) {
    await resetEvent("businessTrip");
  } else {
    // 保留搜尋條件時，表單本體仍重置
    store.postGoOutDataBox = {
      goOutCityId: 0,
      goOutTownId: 0,
      goOutAddress: "",
      goOutRemark: "",
      isFreeClock: true,
      clocktimeId: null,
      goOutStartDate: "",
      goOutEndDate: "",
      allowableMeter: 0,
      isClockAnywhere: false,
      carId: null,
      rentCarStartTime: "",
      rentCarEndTime: "",
      employeeIds: null,
    };
  }
});

// -------------------------
// mounted
// -------------------------

onMounted(async () => {
  setBodyLoading(true);

  try {
    dropdowns.dropdownClocktimeParam.companyId = erpUserInfo.value.companyId;

    await dropdowns.actionGetDropdownCityAsync();
    await dropdowns.actionGetDropdownClocktimeAsync();

    // 無打卡規則
    if (dropdowns.resultDropdownClocktime.infos.length === 0) {
      routerLink.value.switch = true;
      routerLink.value.permission = routeInfo.value.find(
        (item) => item.menuName === "CheckInList"
      )?.isCreate;
      return;
    }

    // 取得打卡資料
    storeClock.param_clockTime.isPage = false;
    storeClock.param_clockTime.companyId = erpUserInfo.value.companyId;
    await storeClock.getClocktimeAsync();

    if (storeClock.data_clocktime.infos.length > 0) {
      const currentClockTime = storeClock.data_clocktime.infos.find(
        (item) => item.clocktimeId === erpUserInfo.value.clocktimeId
      );

      if (currentClockTime) {
        storeClock.param_historyTime.clocktimeId = currentClockTime.clocktimeId;
        storeClock.param_historyTime.clocktimeHistoryId =
          currentClockTime.clocktimeHistoryId;

        await storeClock.getClocktimeHistoryAsync();
      }
    }

    // 依使用者本身資料初始化，不強制覆蓋 erpUserInfo.isFreeClock
    if (erpUserInfo.value.isFreeClock === true) {
      store.postGoOutDataBox.isFreeClock = true;
      store.getPostGoOutDataBox.clocktimeId = null;
    }

    // 預設帶目前的 clocktimeId
    store.getPostGoOutDataBox.clocktimeId =
      storeClock.param_historyTime.clocktimeId;
  } finally {
    setBodyLoading(false);
  }
});

// -------------------------
// 焦點樣式
// -------------------------

const focusTarget = ref(null);

const focusStatus = (event) => {
  focusTarget.value = event.target;
  event.target.classList.add("focus");
};

const blurTest = () => {
  if (focusTarget.value) {
    focusTarget.value.classList.remove("focus");
  }
};

// -------------------------
// 驗證
// -------------------------

const passengerSchema = Yup.array().of(
  Yup.mixed()
    .test(
      "required-except-first",
      "非必填請只留第一個空白欄位",
      (value, context) => {
        const currentIndex = parseInt(context.path.match(/\[(\d+)\]/)[1]);

        // 第一個欄位可空
        if (currentIndex === 0) {
          return true;
        }

        // 其他欄位不可為 null
        return value !== null && value !== "";
      }
    )
    .test("unique", "同車人員不能重複", (value, context) => {
      const array = context.parent;

      if (!value) return true;

      const index = array.indexOf(value);
      const lastIndex = array.lastIndexOf(value);

      return index === lastIndex;
    })
);

const schema = computed(() => {
  if (store.getPostGoOutDataBox.isFreeClock) {
    return Yup.object().shape({
      goOutDateStart: Yup.mixed().required("此為必填欄位"),
      goOutDateEnd: Yup.mixed().required("此為必填欄位"),

      goOutTimeStart: Yup.mixed().test(
        "goOutTimeStart",
        "此為必填欄位",
        () => {
          return Yup.mixed()
            .typeError("此為必填欄位")
            .required("此為必填欄位")
            .isValidSync(goOut.value.timeStart);
        }
      ),

      goOutTimeEnd: Yup.mixed().test(
        "goOutTimeEnd",
        "此為必填欄位",
        () => {
          return Yup.mixed()
            .typeError("此為必填欄位")
            .required("此為必填欄位")
            .isValidSync(goOut.value.timeEnd);
        }
      ),

      carRentDateStart: Yup.mixed().test(
        "carRentDateStart",
        "此為必填欄位",
        (value) => {
          if (isRentCar.value) return value;
          return true;
        }
      ),

      carRentDateEnd: Yup.mixed().test(
        "carRentDateEnd",
        "此為必填欄位",
        (value) => {
          if (isRentCar.value) return value;
          return true;
        }
      ),

      carRentTimeStart: Yup.mixed().test(
        "carRentTimeStart",
        "此為必填欄位",
        () => {
          if (isRentCar.value) return carRent.value.timeStart;
          return true;
        }
      ),

      carRentTimeEnd: Yup.mixed().test(
        "carRentTimeEnd",
        "此為必填欄位",
        () => {
          if (isRentCar.value) return carRent.value.timeEnd;
          return true;
        }
      ),

      compensateText: Yup.string().required("此為必填欄位"),
      clocktimeId: Yup.mixed().required("此為必填欄位"),
      passenger: passengerSchema,
    });
  }

  return Yup.object().shape({
    goOutDateStart: Yup.mixed().required("此為必填欄位"),
    goOutDateEnd: Yup.mixed().required("此為必填欄位"),

    goOutTimeStart: Yup.mixed().test(
      "goOutTimeStart",
      "此為必填欄位",
      () => {
        return Yup.mixed()
          .typeError("此為必填欄位")
          .required("此為必填欄位")
          .isValidSync(goOut.value.timeStart);
      }
    ),

    goOutTimeEnd: Yup.mixed().test(
      "goOutTimeEnd",
      "此為必填欄位",
      () => {
        return Yup.mixed()
          .typeError("此為必填欄位")
          .required("此為必填欄位")
          .isValidSync(goOut.value.timeEnd);
      }
    ),

    carRentDateStart: Yup.mixed().test(
      "carRentDateStart",
      "此為必填欄位",
      (value) => {
        if (isRentCar.value) return value;
        return true;
      }
    ),

    carRentDateEnd: Yup.mixed().test(
      "carRentDateEnd",
      "此為必填欄位",
      (value) => {
        if (isRentCar.value) return value;
        return true;
      }
    ),

    carRentTimeStart: Yup.mixed().test(
      "carRentTimeStart",
      "此為必填欄位",
      () => {
        if (isRentCar.value) return carRent.value.timeStart;
        return true;
      }
    ),

    carRentTimeEnd: Yup.mixed().test(
      "carRentTimeEnd",
      "此為必填欄位",
      () => {
        if (isRentCar.value) return carRent.value.timeEnd;
        return true;
      }
    ),

    goOutCityId: Yup.mixed()
      .nullable()
      .test("", "此為必填欄位", (value) =>
        store.postGoOutDataBox.isClockAnywhere ? true : value
      ),

    goOutTownId: Yup.mixed()
      .nullable()
      .test("", "此為必填欄位", (value) =>
        store.postGoOutDataBox.isClockAnywhere ? true : value
      ),

    goOutAddress: Yup.mixed()
      .nullable()
      .test("", "此為必填欄位", (value) =>
        store.postGoOutDataBox.isClockAnywhere ? true : value
      ),

    compensateText: Yup.string().required("此為必填欄位"),
    clocktimeId: Yup.mixed().required("此為必填欄位"),

    allowableMeter: Yup.mixed()
      .nullable()
      .test("", "請輸入有效內容", (value) =>
        store.postGoOutDataBox.isClockAnywhere ? true : parseInt(value) >= 0
      ),

    passenger: passengerSchema,
  });
});

// -------------------------
// 表單事件
// -------------------------

const onInvalidSubmit = () => {
  const target = document.querySelector(".type_red");

  if (target) {
    const ww = window.innerWidth;
    const height = ww < 1024 ? target.offsetTop - 88 : target.offsetTop - 16;

    window.scroll({
      top: height,
      behavior: "smooth",
    });
  }
};

const cityChange = async () => {
  setBodyLoading(true);

  try {
    await dropdowns.actionGetDropdownTownCityAsync(
      store.getPostGoOutDataBox.goOutCityId
    );
  } finally {
    setBodyLoading(false);
  }
};

const closeJump = () => {
  lightBoxSwitch.value = false;
};

const formLimit = (event) => {
  // 切換外出地點條件時，清空相關欄位
  if (event === 1) {
    store.postGoOutDataBox.goOutCityId = 0;
    store.postGoOutDataBox.goOutTownId = 0;
    store.postGoOutDataBox.goOutAddress = "";
  }

  if (event >= 1) {
    store.postGoOutDataBox.allowableMeter = 0;
  }
};

const send = async () => {
  setBodyLoading(true);

  try {
    // 外出時間
    store.postGoOutDataBox.goOutStartDate = `${dayjs(goOut.value.dateStart).format("YYYY/MM/DD")} ${normalizeTimeString(goOut.value.timeStart)}`;
    store.postGoOutDataBox.goOutEndDate = `${dayjs(goOut.value.dateEnd).format("YYYY/MM/DD")} ${normalizeTimeString(goOut.value.timeEnd)}`;

    if (isRentCar.value) {
      // 借車時間
      store.postGoOutDataBox.rentCarStartTime = `${dayjs(carRent.value.dateStart).format("YYYY/MM/DD")} ${normalizeTimeString(carRent.value.timeStart)}`;
      store.postGoOutDataBox.rentCarEndTime = `${dayjs(carRent.value.dateEnd).format("YYYY/MM/DD")} ${normalizeTimeString(carRent.value.timeEnd)}`;

      // 同車人員：過濾掉空值後再送出
      const selectedEmployeeIds = seqFellowPassengers.value.filter(
        (item) => item !== "" && item !== null && item !== undefined
      );

      store.postGoOutDataBox.employeeIds =
        selectedEmployeeIds.length > 0 ? selectedEmployeeIds : null;
    } else {
      // 不借車時一定清空，避免殘留舊值
      resetRentCarPostData();
    }

    const res = await store.actionPostGoOut();

    lightBoxSwitch.value = true;

    if (!res.data.status) {
      stop.value = true;
      statusText.value = res.data.errorMessage;
    } else {
      stop.value = false;
      statusText.value = "";
    }
  } finally {
    setBodyLoading(false);
  }
};

const onSubmit = async () => {
  await send();
};
</script>

<style lang="scss" scoped></style>