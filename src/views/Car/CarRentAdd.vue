<script setup>
import { ref, computed, onMounted, onUnmounted, watchEffect, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import { storeToRefs } from "pinia";

import { format } from "@/assets/js/common.js";

import { useCarRentStore } from "@/store/rent/rent_car";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useCarStore } from "@/store/car";

// 3rd party plugin
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import { Form, Field, FieldArray } from "vee-validate";
import * as Yup from "yup";
import dayjs from "dayjs";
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

defineProps({ title: String });

const router = useRouter();
const route = useRoute();

const store_dropdown = useStoreDropdowns();
const { dropdown_car, resultDropdownFellowPassengers } = storeToRefs(store_dropdown);
const { getDropdownCar, actionGetDropdownFellowPassengersAsync } = store_dropdown;

const store_rentCar = useCarRentStore();
const { param_post, data_gooutDropdown } = storeToRefs(store_rentCar);
const { postCarRent, intParamPost, getGooutDropdown } = store_rentCar;

const store_car = useCarStore();
const { getCarTypeById } = store_car;
const { data_get: data_currentCar } = storeToRefs(store_car);

const userData = ref({});

onMounted(async () => {
  document.querySelector("body").classList.add("loading");
  userData.value = JSON.parse(localStorage.getItem("erpUserInfo"));
  // await Promise.all([getGooutDropdown(), getDropdownCar()]);
  await getDropdownCar();

  // 無特殊權限要跳醒
  if (userData.value.isRentCarNeedGoout) {
    message_error.value = "請先確認已申請外出單後才可進行申請借車";
    showGoOutRemindLightBox.value = true;
  }

  document.querySelector("body").classList.remove("loading");
});

onUnmounted(async () => {
  intParamPost();
  data_currentCar.value = {};
});

// 調整可用車輛顯示
const carOptions = computed(() =>
  (dropdown_car.value || []).filter(i => i?.status === true)
)

// 日期時間 ------------------------------------------------------------------------

// 欄位初始預設值(包含處理時間進位等邏輯)
const currentTime = computed(() => {
  const now = new Date();
  const totalMinutes = now.getHours() * 60 + now.getMinutes();
  const roundedMinutes = Math.round(totalMinutes / 5) * 5;

  const hr = Math.floor(roundedMinutes / 60).toString().padStart(2, "0");
  const min = (roundedMinutes % 60).toString().padStart(2, "0");

  if (hr === "24") {
    return "00:" + min;
  } else {
    return hr + ":" + min;
  }
});
const currentDate_s = computed(() => {
  const now = new Date();
  const totalMinutes = now.getHours() * 60 + now.getMinutes();

  if (totalMinutes >= 1438) {
    now.setDate(now.getDate() + 1);
  }

  return now;
});
const currentDate_e = computed(() => {
  const now = new Date();
  const totalMinutes = now.getHours() * 60 + now.getMinutes();

  if (totalMinutes >= 1435) {
    now.setDate(now.getDate() + 1);
  }

  return now;
});

// 欄位時間
const date_rentStart = ref(currentDate_s.value);
const date_rentEnd = ref(currentDate_e.value);
const time_rentStart = ref(currentTime.value);
const time_rentEnd = ref(null);

// 用來送出表單的參數
const rentStartDateTime = computed(() => {
  if (date_rentStart.value && time_rentStart.value)
    return `${dayjs(date_rentStart.value).format("YYYY/MM/DD")} ${time_rentStart.value
      }`;
  else return null;
});
const rentEndDateTime = computed(() => {
  if (date_rentEnd.value && time_rentEnd.value)
    return `${dayjs(date_rentEnd.value).format("YYYY/MM/DD")} ${time_rentEnd.value
      }`;
  else return null;
});

// Naive timepicker
const rentStartDate = computed(() => {
  if (date_rentStart.value)
    return dayjs(date_rentStart.value).format("YYYY/MM/DD");
  else return null;
});

const rentEndDate = computed(() => {
  if (date_rentEnd.value) return dayjs(date_rentEnd.value).format("YYYY/MM/DD");
  else return null;
});
const hour_rentStart = computed(() => time_rentStart.value?.split(":")[0]);
const min_rentStart = computed(() => time_rentStart.value?.split(":")[1]);
const hour_rentEnd = computed(() => time_rentEnd.value?.split(":")[0]);
const min_rentEnd = computed(() => time_rentEnd.value?.split(":")[1]);

const startHourDisabled = (hour) => {
  if (rentStartDate.value === rentEndDate.value && time_rentEnd.value) {
    return hour > hour_rentEnd.value;
  }
};

const startMinDisabled = (min, selectedHour) => {
  if (
    rentStartDate.value === rentEndDate.value &&
    time_rentEnd.value &&
    selectedHour === Number(hour_rentEnd.value)
  ) {
    return min >= min_rentEnd.value;
  }
};

const endHourDisabled = (hour) => {
  if (rentStartDate.value === rentEndDate.value && time_rentStart.value) {
    return hour < hour_rentStart.value;
  }
};

const endMinDisabled = (min, selectedHour) => {
  if (
    rentStartDate.value === rentEndDate.value &&
    time_rentStart.value &&
    selectedHour === Number(hour_rentStart.value)
  ) {
    return min <= min_rentStart.value;
  }
};

const clearTime = (date, time) => {
  if (rentStartDate.value && rentEndDate.value) {
    if (dayjs(rentStartDate.value).isAfter(dayjs(rentEndDate.value))) {
      date_rentEnd.value = null;
      time_rentEnd.value = null;
    }
    // 當日期相同時，比較時間大小，若開始時間大於結束時間則會清空結束時間欄位
    if (
      dayjs(rentStartDate.value).isSame(dayjs(rentEndDate.value)) &&
      time_rentStart.value &&
      time_rentEnd.value
    ) {
      const startMinutes =
        Number(time_rentStart.value.split(":")[0].trim()) * 60 +
        Number(time_rentStart.value.split(":")[1].trim());
      const endMinutes =
        Number(time_rentEnd.value.split(":")[0].trim()) * 60 +
        Number(time_rentEnd.value.split(":")[1].trim());
      if (startMinutes >= endMinutes) {
        time_rentEnd.value = null;
      }
    }
  }
};

// --------------------------------------------------------------------------------

// 當選擇時間改變時，就去更新車型下拉選單，判斷該時間是否有人租借
const updateDropdown = async (startTime = null, endTime = null) => {
  document.querySelector("body").classList.add("loading");
  const params = {
    startTime: startTime,
    endTime: endTime,
    isRentCar: true,
  };
  await getDropdownCar(params);
  document.querySelector("body").classList.remove("loading");
};

const carMiles = computed(() => {
  return data_currentCar.value?.info?.currentDrive ?? "-"
});

// vee-validate
const schema = computed(() => {
  return Yup.object().shape({
    date_rentStart: Yup.mixed().test(
      "date_test",
      "此為必填欄位",
      (value) => !!date_rentStart.value
    ),
    date_rentEnd: Yup.mixed().test(
      "date_test",
      "此為必填欄位",
      (value) => !!date_rentEnd.value
    ),
    time_rentStart: Yup.mixed().test(
      "time_test",
      "此為必填欄位",
      (value) => !!time_rentStart.value
    ),
    time_rentEnd: Yup.mixed().test(
      "time_test",
      "此為必填欄位",
      (value) => !!time_rentEnd.value
    ),
    carId: Yup.mixed()
      .test("carSelect", "此為必填欄位", () => {
        if (!userData.value.canSelectCar) return true;
        return !!param_post.value.carId;
      })
      .test("hasCar", "目前無可用的車輛", () => {
        if (!userData.value.canSelectCar) return true;
        return carOptions.value.length !== 0;
      }),
    applyRemark: Yup.string().nullable().required("此為必填欄位"),
  });
});

const formSubmit = async (values) => {
  document.querySelector("body").classList.add("loading");

  param_post.value.rentStartTime = rentStartDateTime.value;
  param_post.value.rentEndTime = rentEndDateTime.value;
  param_post.value.employeeIds = values.passenger.filter(item => item !== "");

  const { data } = await postCarRent();

  if (!data.status) {
    message_error.value = data.errorMessage;

    showLightBox.value = true;
    document.querySelector("body").classList.remove("loading");
    return;
  }

  router.push({ name: "CarRentInsetList" });
  document.querySelector("body").classList.remove("loading");
};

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

watchEffect(() => {
  // 借車下拉選單更新後，選中的車子已不存在則清空欄位
  const selectedCarId = param_post.value.carId;
  const carIds = dropdown_car.value.map((item) => item.value);
  if (!carIds.includes(selectedCarId)) {
    param_post.value.carId = 0;
  }
});

// 無外出申請單時，當日期更新時，更新汽車下拉選單
watch(
  [rentStartDateTime, rentEndDateTime],
  async ([start, end]) => {
    if (!start || !end) return;
    await updateDropdown(start, end);
  }
);

// lightbox -------
const showLightBox = ref(false);
const message_error = ref("");

const showGoOutRemindLightBox = ref(false);

const loadingFellowPassengers = ref(false);

const formRef = ref(null);

watch(
  [rentStartDateTime, rentEndDateTime],
  async ([start, end]) => {
    if (!start || !end) {
      return;
    }

    formRef.value?.setFieldValue("passenger", [""]);

    loadingFellowPassengers.value = true;

    try {
      await actionGetDropdownFellowPassengersAsync({
        searchDateStart: start,
        searchDateEnd: end,
      });
    } finally {
      loadingFellowPassengers.value = false;
    }
  }
);

// 同車人員列表
const dropdownFellowPassengers = computed(() => {
  return (resultDropdownFellowPassengers.value || []).filter((item) => {
    return item.value !== userData.value.employeeId;
  });
});

// 依照目前列數，過濾可選名單
const getPassengerOptions = (currentIndex, fields) => {
  const passengerValues = fields.map((field) => field.value);

  const selectedValues = passengerValues.filter(
    (item, index) =>
      index !== currentIndex &&
      item !== "" &&
      item !== null &&
      item !== undefined
  );

  return dropdownFellowPassengers.value.filter((person) => {
    const isCurrentSelected = person.value === passengerValues[currentIndex];
    const isSelectedByOthers = selectedValues.includes(person.value);

    return isCurrentSelected || !isSelectedByOthers;
  });
};

</script>

<template>
  <div class="content_box">
    <UserInformation />

    <LightBox :lightBoxSwitch="showLightBox" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ message_error }}
        </p>
      </div>
      <div class="btn_box jcc">
        <template v-if="message_error === '需先申請外出單'">
          <Router-link :to="{ name: 'BusinessTripList' }" class="btn deep l_size long_size">
            查看外出單
          </Router-link>
        </template>
        <template v-else>
          <a href="javascript:;" class="btn deep l_size long_size" @click="showLightBox = false">
            關閉
          </a>
        </template>
      </div>
    </LightBox>
    <LightBox :lightBoxSwitch="showGoOutRemindLightBox" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ message_error }}
        </p>
      </div>
      <div class="btn_box jcc">
        <a href="javascript:;" class="btn deep l_size long_size" @click="showGoOutRemindLightBox = false;">
          確認，繼續借車
        </a>
        <Router-link :to="{ name: 'BusinessTripAdd' }" class="btn gray l_size long_size">
          申請外出單
        </Router-link>
      </div>
    </LightBox>

    <p class="out_title">{{ title }}</p>

    <Form ref="formRef" class="content_main" id="form_addCarRent" name="form_addCarRent" @submit="formSubmit"
      @invalid-submit="onInvalidSubmit" :validation-schema="schema" :initial-values="{ passenger: [''] }"
      v-slot="{ errors }">
      <div class="label_form">

        <!-- 開始 / 結束時間 -->
        <div class="row_type">
          <div class="row_title d_rwd_none">*開始時間</div>
          <div class="row_content c3">
            <div class="text_box date" :class="{ type_red: errors.date_rentStart }">
              <label class="text_main has_date">
                <Field type="date" v-slot="{ field }" name="date_rentStart">
                  <Datepicker class="date_picker_fit" :class="{ haveVal: date_rentStart }" week-start="0" locale="zh-TW"
                    v-model="date_rentStart" v-bind="field" autoApply showNowButton nowButtonLabel="TODAY"
                    hideOffsetDates :enableTimePicker="false" :format="format" :minDate="new Date()"
                    @update:model-value="clearTime()">
                    <template #input-icon>
                      <ShowSvg name="date2" />
                    </template>
                  </Datepicker>
                </Field>

                <b class="title" :class="{ focus: date_rentStart }">開始日期</b>
              </label>
              <span v-show="errors.date_rentStart" class="remind_text">{{
                errors.date_rentStart
              }}</span>
            </div>

            <div class="text_box" :class="{
              type_red: errors.time_rentStart,
              disabled: !date_rentStart,
            }">
              <label class="text_main has_date">
                <NConfigProvider :theme-overrides="themeOverrides">
                  <Field type="time" name="time_rentStart" v-slot="{ field }">
                    <NTimePicker v-bind="field" v-model:formatted-value="time_rentStart" value-format="HH:mm"
                      format="HH : mm" placeholder="" :minutes="mins" @blur="blur" @focus="focusStatus" :actions="null"
                      :is-hour-disabled="startHourDisabled" :is-minute-disabled="startMinDisabled"
                      :input-readonly="true">
                      <template #icon>
                        <ShowSvg name="clock-wide"></ShowSvg>
                      </template>
                    </NTimePicker>
                  </Field>
                </NConfigProvider>

                <b class="title" :class="{ focus: time_rentStart }">開始時間</b>

                <span v-show="errors.time_rentStart" class="remind_text">{{
                  errors.time_rentStart
                }}</span>
              </label>
            </div>
          </div>
        </div>

        <div class="row_type">
          <div class="row_title d_rwd_none">*結束時間</div>
          <div class="row_content c3">
            <div class="text_box date" :class="{ type_red: errors.date_rentEnd }">
              <label class="text_main has_date">
                <Field type="date" v-slot="{ field }" name="date_rentEnd">
                  <Datepicker class="date_picker_fit" :class="{ haveVal: date_rentEnd }" v-model="date_rentEnd"
                    v-bind="field" week-start="0" locale="zh-TW" autoApply showNowButton nowButtonLabel="TODAY"
                    hideOffsetDates :format="format" :minDate="date_rentStart" :enableTimePicker="false"
                    @update:model-value="clearTime()">
                    <template #input-icon>
                      <ShowSvg name="date2" />
                    </template>
                  </Datepicker>
                </Field>

                <b class="title" :class="{ focus: date_rentEnd }">結束日期</b>
              </label>
              <span v-show="errors.date_rentEnd" class="remind_text">{{
                errors.date_rentEnd
              }}</span>
            </div>

            <div class="text_box" :class="{
              type_red: errors.time_rentEnd,
              disabled: !date_rentEnd,
            }">
              <label class="text_main has_date">
                <NConfigProvider :theme-overrides="themeOverrides">
                  <Field type="time" name="time_rentEnd" v-slot="{ field }">
                    <NTimePicker v-bind="field" v-model:formatted-value="time_rentEnd" value-format="HH:mm"
                      format="HH : mm" placeholder="" :minutes="mins" @blur="blur" @focus="focusStatus" :actions="null"
                      :is-hour-disabled="endHourDisabled" :is-minute-disabled="endMinDisabled" :input-readonly="true">
                      <template #icon>
                        <ShowSvg name="clock-wide"></ShowSvg>
                      </template>
                    </NTimePicker>
                  </Field>
                </NConfigProvider>

                <b class="title" :class="{ focus: time_rentEnd }">結束時間</b>

                <span v-show="errors.time_rentEnd" class="remind_text">{{
                  errors.time_rentEnd
                }}</span>
              </label>
            </div>
          </div>
        </div>

        <!-- 選擇車牌 -->
        <div class="row_type" v-if="userData.canSelectCar">
          <div class="row_title d_rwd_none">選擇車輛</div>
          <div class="row_content break gap_small">
            <div class="select_box" :class="{
              type_red: errors.carId,
              disabled: !rentStartDateTime || !rentEndDateTime,
            }">
              <label class="select_main">
                <Field as="select" name="carId" required v-model.number="param_post.carId"
                  @change="getCarTypeById(param_post.carId)">
                  <option value="" disabled>請選擇</option>
                  <template v-for="item in carOptions" :key="item.value">
                    <option :value="item.value">
                      {{ item.text }}
                    </option>
                  </template>
                </Field>

                <b class="title">車輛</b>
                <ShowSvg name="arrow_b" />
              </label>

              <span v-show="errors.carId" class="remind_text">{{
                errors.carId
              }}</span>
            </div>
          </div>
        </div>

        <!-- 公里數 -->
        <div class="row_type" v-if="userData.canSelectCar">
          <div class="row_title">公里數</div>
          <div class="inline_title_box">
            <p class="inline_title">
              {{ carMiles }}
            </p>
          </div>
        </div>

        <!-- 新增同車人員 -->
        <div class="row_type">
          <div class="row_title d_rwd_none">同車人員</div>
          <div class="row_content">
            <div class="fellowPassengerBox">
              <FieldArray name="passenger" v-slot="{ fields, push, remove }">
                <template v-for="(field, index) in fields" :key="field.key">
                  <div class="select_box right_icon" :class="{ type_red: errors[`passenger[${index}]`] }">
                    <label class="select_main">
                      <Field as="select" :name="`passenger[${index}]`"
                        :disabled="!rentStartDateTime || !rentEndDateTime || loadingFellowPassengers" required>
                        <option value="">請選擇</option>
                        <option v-for="people in getPassengerOptions(index, fields)" :key="people.value"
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
                    <a href="javascript:;" class="icon" @click="remove(index)" v-if="fields.length > 1">
                      <ShowSvg name="remove"></ShowSvg>
                    </a>
                  </div>
                </template>
                <button type="button"
                  v-if="rentStartDateTime && rentEndDateTime && fields.length < dropdownFellowPassengers.length"
                  class="btn addPassenger c_main" @click="push('')">
                  <span>+ 新增</span>
                </button>
              </FieldArray>
            </div>
          </div>
        </div>

        <!-- 借車申請說明 (無外出申請單時) -->
        <div class="row_type">
          <div class="row_title d_rwd_none">借車申請說明</div>

          <div class="row_content">
            <div class="textarea_box full" :class="{ type_red: errors.applyRemark }">
              <label>
                <Field as="textarea" name="applyRemark" cols="30" rows="10" v-model="param_post.applyRemark"
                  maxlength="200">
                </Field>
                <b class="title">借車申請說明</b>

                <span class="textCount">
                  {{ param_post.applyRemark.length }} / 200
                </span>
                <span class="remind_text" v-show="errors.applyRemark">
                  {{ errors.applyRemark }}
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </Form>

    <div class="btn_box jcc">
      <button type="submit" form="form_addCarRent" class="btn yellow img_w16 l_size">
        <ShowSvg name="send" />送出申請
      </button>

      <router-link :to="{ name: 'CarRentList' }" class="btn gray l_size">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.fellowPassengerBox {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;

  .select_box {
    width: 100%;
  }

  .addPassenger {
    width: auto;
    min-width: unset;
    height: auto;
    padding: 0;
    background-color: transparent;
    font-size: 16px;
  }
}
</style>
