<script setup>
import { ref, watch, onMounted, onUnmounted, shallowRef } from "vue";
import { useRoute, useRouter, onBeforeRouteLeave } from "vue-router";
import { computed } from "@vue/reactivity";
import { storeToRefs } from "pinia";
import { useObjectUrl } from "@vueuse/core";

import { useStoreDropdowns } from "@/store/dropdowns";
import { useCarRentStore } from "@/store/rent/rent_car";
import { useCarStore } from "@/store/car";

import { format, dateFactory, numberOnlyNoDot } from "@/assets/js/common.js";

import { getBase64 } from "@/assets/js/common.js";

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

import ShowSvg from "@/components/ShowSvg.vue";
import UserInformation from "@/components/UserInformation.vue";
import LightBox from "@/components/LightBox.vue";
import { useFileStore } from "@/store/File";

defineProps({ title: String, isView: Boolean });

const router = useRouter();
const route = useRoute();

const store_file = useFileStore();
const { img_sizeErrMsg, img_sizeLimit, img_supported, img_typeErrMsg } =
  store_file;

const store_dropdown = useStoreDropdowns();
const { dropdown_car, dropdown_gasTank } = storeToRefs(store_dropdown);
const { getDropdownCar, getDropdownGasTank } = store_dropdown;

const store_car = useCarStore();
const { getCarTypeById } = store_car;
const { data_get: data_currentCar } = storeToRefs(store_car);

const store_rentCar = useCarRentStore();
const { param_post, data_get, param_post_drop } = storeToRefs(store_rentCar);
const { getCarRent, postCarDrop, intParamPostDrop } = store_rentCar;

const id_rent = Number(route.params.id);
const data_rent = ref({});

onMounted(async () => {
  document.querySelector("body").classList.add("loading");

  await Promise.all([
    getDropdownCar(),
    getCarRent(id_rent),
    getDropdownGasTank(),
  ]);
  await getCarTypeById(data_get.value.info.carId);
  dataTrans();

  document.querySelector("body").classList.remove("loading");
});

function dataTrans() {
  data_rent.value = data_get.value.info;

  const { date: rentStart_date, time: rentStart_time } = _dateTrans(
    data_get.value.info.rentStartTime
  );
  const { date: rentEnd_date, time: rentEnd_time } = _dateTrans(
    data_get.value.info.rentEndTime
  );

  date_rentStart.value = rentStart_date;
  time_rentStart.value = rentStart_time;
  date_rentEnd.value = rentEnd_date;
  time_rentEnd.value = rentEnd_time;

  // -------------------
  function _dateTrans(source) {
    const split = source.split("T");
    const timeSplit = split[1].split(":");

    return { date: split[0], time: `${timeSplit[0]}:${timeSplit[1]}` };
  }

  // -------------------
  dropdown_gasTank.value.shift();
}

onUnmounted(async () => {
  intURL();
  intParamPostDrop();
  data_get.value = {};
  data_currentCar.value = {};
});

onBeforeRouteLeave((to) => {
  if (to.name !== "CarRentList")
    sessionStorage.removeItem("paramGet_carRentList");
});

const date_rentStart = ref();
const date_rentEnd = ref();
const time_rentStart = ref();
const time_rentEnd = ref();

const currentTimeforTimePicker = computed(() => {
  let hours = new Date().getHours();
  let minutes = Math.round(new Date().getMinutes() / 5) * 5;
  if (minutes === 60) {
    hours += 1;
    minutes = 0;
    if (hours === 24) {
      hours = 0;
    }
  }
  return String(hours).padStart(2, '0') + ":" + String(minutes).padStart(2, '0');
});
const date_rentDrop = ref(new Date());
const time_rentDrop = ref(currentTimeforTimePicker.value);


const carMiles = computed(() => {
  return data_currentCar.value?.info?.currentDrive ?? "-"
});

const fellowPassengers = computed(() => {
  const peoples = [];
  if (data_rent.value?.fellowPassengers?.length > 0) {
    data_rent.value?.fellowPassengers?.forEach(item => peoples.push(item.employeeName.split("-")[1]));
     return peoples.join(', ');
  }
  return "-";
});

// img upload ----------------
const img_empty = ref({
  currentDriveFile: false,
  img_carLook0: false,
  img_carLook1: false,
  img_carLook2: false,
  img_carLook3: false,
});
const event_mono = shallowRef(null);
const carLook0 = shallowRef(null);
const carLook1 = shallowRef(null);
const carLook2 = shallowRef(null);
const carLook3 = shallowRef(null);
const intURL = () => {
  event_mono.value = null;
  carLook0.value = null;
  carLook1.value = null;
  carLook2.value = null;
  carLook3.value = null;
};

const url_mono = {
  currentDriveFile: useObjectUrl(event_mono),
  img_carLook0: useObjectUrl(carLook0),
  img_carLook1: useObjectUrl(carLook1),
  img_carLook2: useObjectUrl(carLook2),
  img_carLook3: useObjectUrl(carLook3),
}
const imgUpload = async (
  event,
  imgIndex = null
) => {
  const file = event?.target?.files?.[0];
  if (file?.size > img_sizeLimit) return imgDelete(imgIndex);
  if (!img_supported.includes(file?.name.split(".").at(-1))) return imgDelete(imgIndex);

  if (file) {
    switch (imgIndex) {
      case null:
        event_mono.value = file;
        break;
      case 0:
        carLook0.value = file;
        break;
      case 1:
        carLook1.value = file;
        break;
      case 2:
        carLook2.value = file;
        break;
      case 3:
        carLook3.value = file;
        break;
    }

    if (imgIndex !== null) {
      param_post_drop.value.carAppearanceFile[imgIndex].filePath = url_mono[`img_carLook${imgIndex}`];
      param_post_drop.value.carAppearanceFile[imgIndex].oriFileName = file.name;
      param_post_drop.value.carAppearanceFile[imgIndex].fileExtension = file.name.split(".").at(-1);
      param_post_drop.value.carAppearanceFile[imgIndex].baseString = await getBase64(event.target.files[0]);
      img_empty.value[`img_carLook${imgIndex}`] = false;
    } else {
      param_post_drop.value.currentDriveFile.filePath = url_mono.currentDriveFile;
      param_post_drop.value.currentDriveFile.oriFileName = file.name;
      param_post_drop.value.currentDriveFile.fileExtension = file.name.split(".").at(-1);
      param_post_drop.value.currentDriveFile.baseString = await getBase64(event.target.files[0]);
      img_empty.value.currentDriveFile = false;
    }

  } else imgDelete(imgIndex);
};

const imgDelete = (imgIndex = null) => {

  if (imgIndex === null) {
    param_post_drop.value.currentDriveFile = {
      baseString: "",
      fileExtension: "",
      oriFileName: "",
      filePath: "",
    };
    img_empty.value.currentDriveFile = true;
  } else {
    param_post_drop.value.carAppearanceFile[imgIndex] = {
      baseString: "",
      fileExtension: "",
      oriFileName: "",
      filePath: "",
    }
    img_empty.value[`img_carLook${imgIndex}`] = true;
  }
};

const showImgEvent = (url) => {
  const iframe = window.open();
  iframe.document.open();
  iframe.document.write(
    `<iframe src="${url}" width="100%" height="100%" style="border:none;"></iframe>`
  );
  iframe.document.close();
};

// ----------------
const hasRejectRemark = computed(() => {
  const result = data_get.value?.info?.rentWorkflowItemDetails?.find(
    (item) => item.rejectRemark
  );

  return result;
});

// vee-validate ----------------
const schema = computed(() => {
  return Yup.object().shape({
    date_rentDrop: Yup.string().nullable().required("此為必填欄位"),
    time_rentDrop: Yup.mixed().test(
      "time_test",
      "此為必填欄位",
      (value) => !!time_rentDrop.value
    ),
    img_mile: Yup.mixed()
      .test("fileType", img_typeErrMsg, (value) => {
        if (value) return img_supported.includes(value?.name.split(".").at(-1));
        else return true;
      })
      .test("fileSize", img_sizeErrMsg, (value) => {
        if (value) return value.size <= img_sizeLimit;
        else return true;
      }),
    img_carLook0: Yup.mixed()
      .test("fileType", img_typeErrMsg, (value) => {
        if (value) return img_supported.includes(value?.name.split(".").at(-1));
        else return true;
      })
      .test("fileSize", img_sizeErrMsg, (value) => {
        if (value) return value.size <= img_sizeLimit;
        else return true;
      }),
    img_carLook1: Yup.mixed()
      .test("fileType", img_typeErrMsg, (value) => {
        if (value) return img_supported.includes(value?.name.split(".").at(-1));
        else return true;
      })
      .test("fileSize", img_sizeErrMsg, (value) => {
        if (value) return value.size <= img_sizeLimit;
        else return true;
      }),
    img_carLook2: Yup.mixed()
      .test("fileType", img_typeErrMsg, (value) => {
        if (value) return img_supported.includes(value?.name.split(".").at(-1));
        else return true;
      })
      .test("fileSize", img_sizeErrMsg, (value) => {
        if (value) return value.size <= img_sizeLimit;
        else return true;
      }),
    img_carLook3: Yup.mixed()
      .test("fileType", img_typeErrMsg, (value) => {
        if (value) return img_supported.includes(value?.name.split(".").at(-1));
        else return true;
      })
      .test("fileSize", img_sizeErrMsg, (value) => {
        if (value) return value.size <= img_sizeLimit;
        else return true;
      }),
    // isHighway: Yup.string().nullable().required("此為必填欄位"),
    // isStreetParking: Yup.string().nullable().required("此為必填欄位"),
    isScratch: Yup.string().nullable().required("此為必填欄位"),
    gasTankStatus: Yup.string().nullable().required("此為必填欄位"),
    currentDrive: Yup.string().nullable().required("此為必填欄位")
      .test(
        "currentDrive",
        "需大於借車時的公里數",
        (value) => value && carMiles.value !== "-" ? value >= carMiles.value : true
      ),
  });
});

const formSubmit = async () => {
  let isIssue = false;

  if (!param_post_drop.value.currentDriveFile.filePath) {
    img_empty.value.currentDriveFile = true;
    isIssue = true;
  }

  param_post_drop.value.carAppearanceFile.forEach((item, index) => {
    if (!item.filePath) {
      img_empty.value[`img_carLook${index}`] = true;
      isIssue = true;
    }
  });

  if (isIssue) {
    scrollToError();
    return;
  }

  await sendData();
};

const sendData = async () => {
  document.querySelector("body").classList.add("loading");

  param_post_drop.value.rentCarApplyId = id_rent;
  param_post_drop.value.dropOffTime = datePlusTime(
    date_rentDrop.value,
    time_rentDrop.value
  );

  const { data } = await postCarDrop();

  if (!data.status) {
    message_error.value = data.errorMessage;

    showLightBox.value = true;
    document.querySelector("body").classList.remove("loading");
    return;
  }

  router.push({ name: "CarRentInsetList" });
  document.querySelector("body").classList.remove("loading");
}

function datePlusTime(date, time) {
  const timeTransformed = time.split(" ").join("");
  const dateTransformed = dayjs(date).format("YYYY/MM/DD");

  return `${dateTransformed} ${timeTransformed}`;
}

const onInvalidSubmit = ({ values, errors, results }) => {
  if (!param_post_drop.value.currentDriveFile.filePath) img_empty.value.currentDriveFile = true;
  param_post_drop.value.carAppearanceFile.forEach((item, index) => {
    if (!item.filePath) {
      img_empty.value[`img_carLook${index}`] = true;
    }
  });

  scrollToError();
};

const scrollToError = () => {
  const target = document.querySelector(".type_red");
  const imgEmpty = document.querySelector(".warnText");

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
  } else if (imgEmpty) {
    const ww = window.innerWidth;
    let height;
    if (ww < 1024) {
      height = imgEmpty.offsetTop - 88;
    } else {
      height = imgEmpty.offsetTop - 16;
    }

    window.scroll({
      top: height,
      behavior: "smooth",
    });
  }
}

// lightbox -------
const showLightBox = ref(false);
const message_error = ref("");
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
        <a
          href="javascript:;"
          class="btn deep l_size long_size"
          @click="(showLightBox = false), (message_error = '')"
        >
          關閉
        </a>
      </div>
    </LightBox>

    <p class="out_title">{{ title }}</p>

    <Form
      class="content_main stop_event"
      id="form_addCarRent"
      name="form_addCarRent"
    >
      <div class="label_form">
        <!-- 開始 / 結束時間 -->
        <div class="row_type">
          <div class="row_title d_rwd_none">*開始時間</div>
          <div class="row_content c3">
            <div class="text_box">
              <label class="text_main">
                <input type="text" v-model="date_rentStart" required />
                <b class="title">開始日期</b>
              </label>
            </div>

            <div class="text_box">
              <label class="text_main">
                <input type="text" v-model="time_rentStart" required />
                <b class="title">開始時間</b>
              </label>
            </div>
          </div>
        </div>

        <div class="row_type">
          <div class="row_title d_rwd_none">*結束時間</div>
          <div class="row_content c3">
            <div class="text_box">
              <label class="text_main">
                <input type="text" v-model="date_rentEnd" required />
                <b class="title">結束日期</b>
              </label>
            </div>

            <div class="text_box">
              <label class="text_main">
                <input type="text" v-model="time_rentEnd" required />
                <b class="title">結束時間</b>
              </label>
            </div>
          </div>
        </div>

        <!-- 選擇車牌 -->
        <div class="row_type">
          <div class="row_title d_rwd_none">*選擇車輛</div>
          <div class="row_content c2 break gap_small">
            <div class="select_box">
              <label class="select_main">
                <Field
                  as="select"
                  name="carId"
                  required
                  v-model="data_rent.carId"
                >
                  <option value="" selected disabled>請選擇</option>
                  <template v-for="item in dropdown_car" :key="item.value">
                    <option :value="item.value">
                      {{ item.text }}
                    </option>
                  </template>
                </Field>

                <b class="title">車輛</b>
                <ShowSvg name="arrow_b" />
              </label>
            </div>
          </div>
        </div>

        <!-- 借車人員 -->
        <div class="row_type">
          <div class="row_title">借車人員</div>
          <div class="inline_title_box">
            <p class="inline_title">
              {{ data_rent?.applyName ?? '-' }}
            </p>
          </div>
        </div>

        <!-- 同車人員 -->
        <div class="row_type">
          <div class="row_title">同車人員</div>
          <div class="inline_title_box">
            <p class="inline_title">
              {{ fellowPassengers }}
            </p>
          </div>
        </div>

        <!-- 公里數 -->
        <div class="row_type">
          <div class="row_title">公里數</div>
          <div class="inline_title_box">
            <p class="inline_title">
              {{ carMiles }}
            </p>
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
                  v-model="data_rent.applyRemark"
                  maxlength="200"
                ></textarea>

                <b class="title">申請說明 </b>

                <span class="textCount">
                  {{ param_post.applyRemark.length }} / 200
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </Form>

    <template v-if="data_rent?.rentWorkflowItemDetails?.length">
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
              v-for="(item, id) in data_rent?.rentWorkflowItemDetails"
              :key="item.flowRoleId"
            >
              <td
                class="status"
                :class="
                  item.isApprove !== null
                    ? 'computed'
                    : data_rent?.rentWorkflowItemDetails[id - 1]?.isApprove ===
                      true
                    ? 'edit'
                    : 'none'
                "
                :data-id="id"
              >
                <b></b>
              </td>
              <td class="nowrap flow_role">{{ item.flowRoleName }}</td>
              <td class="nowrap workflow_role" :data-role="item.flowRoleName">
                {{ item.employeeName }}
              </td>
              <td class="tc" :class="item.workflowDate ? 'flow_time' : null">
                {{
                  item.workflowDate
                    ? dateFactory.dateFormatWithZero(
                        new Date(item.workflowDate)
                      )
                    : ""
                }}
                {{
                  item.workflowDate
                    ? dateFactory.timeFormatWithZeroDeleteSec(
                        new Date(item.workflowDate)
                      )
                    : ""
                }}
              </td>
              <td
                class="nowrap flow tc"
                :class="item.isApprove ? 'green' : 'red'"
              >
                <span>{{
                  item.isApprove
                    ? "同意"
                    : item.isApprove === false
                    ? "駁回"
                    : "尚未簽核"
                }}</span>
              </td>
              <td class="reason" v-if="hasRejectRemark">
                {{ item.rejectRemark }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <template v-if="data_rent?.rentCarDrivers?.length">
      <p class="out_title">轉換人員</p>

      <div class="flow_table_box">
        <table>
          <thead>
            <tr>
              <th class="status"></th>
              <th class="nowrap">人員角色</th>
              <th class="nowrap">人員</th>
              <th class="tc">開始時間</th>
              <th class="tc">結束時間</th>
              <th class="nowrap tc flow">簽核</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="(item, id) in data_rent?.rentCarDrivers"
              :key="item.drivingStartTime"
            >
              <td
                class="status rwd_line_fix computed"
                :data-id="id"
              >
                <b></b>
              </td>
              <td class="nowrap flow_role">駕駛人員</td>
              <td class="nowrap workflow_role" :data-role="item.flowRoleName">
                {{ item.driverName }}
              </td>
              <td class="tc">
                {{
                  item.drivingStartTime
                    ? dateFactory.dateFormatWithZero(
                        new Date(item.drivingStartTime)
                      )
                    : ""
                }}
                {{
                  item.drivingStartTime
                    ? dateFactory.timeFormatWithZeroDeleteSec(
                        new Date(item.drivingStartTime)
                      )
                    : ""
                }}
              </td>
              <td class="tc">
                {{
                  item.drivingEndTime
                    ? dateFactory.dateFormatWithZero(
                        new Date(item.drivingEndTime)
                      )
                    : ""
                }}
                {{
                  item.drivingEndTime
                    ? dateFactory.timeFormatWithZeroDeleteSec(
                        new Date(item.drivingEndTime)
                      )
                    : ""
                }}
              </td>
              <td class="nowrap flow tc green">
                <span v-if="id !== data_rent?.rentCarDrivers.length - 1">同意</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <Form
      class="content_main"
      id="form_carRentDrop"
      name="form_carRentDrop"
      @submit="formSubmit"
      @invalid-submit="onInvalidSubmit"
      :validation-schema="schema"
      v-slot="{ errors }"
    >
      <div class="label_form">
        <!-- 開始 / 結束時間 -->
        <div class="row_type">
          <div class="row_title d_rwd_none">*歸還時間</div>
          <div class="row_content c3">
            <div
              class="text_box date"
              :class="{ type_red: errors.date_rentDrop }"
            >
              <label class="text_main has_date">
                <Field type="date" v-slot="{ field }" name="date_rentDrop" v-model="date_rentDrop">
                  <Datepicker
                    class="date_picker_fit"
                    :class="{ haveVal: date_rentDrop }"
                    week-start="0"
                    locale="zh-TW"
                    v-model="field.value"
                    v-bind="field"
                    autoApply
                    showNowButton
                    nowButtonLabel="TODAY"
                    hideOffsetDates
                    :enableTimePicker="false"
                    :format="format"
                    :min-date="date_rentStart"
                  >
                    <template #input-icon>
                      <ShowSvg name="date2" />
                    </template>
                  </Datepicker>
                </Field>

                <b class="title" :class="{ focus: date_rentDrop }">歸還日期</b>
              </label>
              <span v-show="errors.date_rentDrop" class="remind_text">{{
                errors.date_rentDrop
              }}</span>
            </div>

            <div
              class="text_box"
              :class="{
                type_red: errors.time_rentDrop,
                disabled: !date_rentDrop,
              }"
            >
              <label class="text_main has_date">
                <NConfigProvider :theme-overrides="themeOverrides">
                  <Field type="time" name="time_rentDrop" v-slot="{ field }">
                    <NTimePicker
                      v-bind="field"
                      v-model:formatted-value="time_rentDrop"
                      value-format="HH:mm"
                      format="HH : mm"
                      placeholder=""
                      :minutes="mins"
                      @blur="blur"
                      @focus="focusStatus"
                      :actions="null"
                      :input-readonly="true"
                    >
                      <template #icon>
                        <ShowSvg name="clock-wide" />
                      </template>
                    </NTimePicker>
                  </Field>
                </NConfigProvider>

                <b class="title" :class="{ focus: time_rentDrop }">歸還時間</b>

                <span v-show="errors.time_rentDrop" class="remind_text">{{
                  errors.time_rentDrop
                }}</span>
              </label>
            </div>
          </div>
        </div>

        <!-- 公里數 -->
        <div class="row_type">
          <div class="row_title">*公里數</div>
          <div class="row_content c3">
            <div class="text_box" :class="{ type_red: errors.currentDrive }">
              <label class="text_main">
                <Field
                  name="currentDrive"
                  required
                  type="text"
                  v-model="param_post_drop.currentDrive"
                  @keypress="numberOnlyNoDot($event)"
                >
                </Field>
                <b class="title">公里數</b>
              </label>
              <span v-show="errors.currentDrive" class="remind_text">{{
                errors.currentDrive
              }}</span>
            </div>
          </div>
        </div>

        <!-- 附檔 -->
        <div class="row_type">
          <p class="row_title">*公里數圖檔</p>

          <div class="row_content break">
            <div class="box full">
              <div class="file_area">
                <div class="file_out">
                  <div
                    class="file_box"
                    :class="{ warnStyle: errors.img_mile || img_empty.currentDriveFile }"
                  >
                    <div class="file_main">
                      <p class="name">
                        附檔
                        <b
                          v-if="param_post_drop?.currentDriveFile?.filePath"
                          @click="imgDelete()"
                        >
                          <ShowSvg name="close" />
                        </b>
                      </p>

                      <div>
                        <label>
                          <Field
                            type="file"
                            name="img_mile"
                            @change="imgUpload($event)"
                            accept=".jpg,.jpeg,.png,.webp"
                          />

                          <p
                            v-if="!param_post_drop?.currentDriveFile?.filePath"
                          >
                            <span>選取圖片上傳</span>
                          </p>
                          <img
                            v-else
                            :src="param_post_drop?.currentDriveFile?.filePath"
                            alt="upload preview"
                          />

                          <!-- @click="
                              updateData.showImgEvent(
                                store.postLeaveParam.leaveFilePath
                              )
                            " -->
                          <a
                            v-else
                            href="javascript:;"
                            target="_blank"
                            class="useImg"
                            @click="
                              showImgEvent(
                                param_post_drop?.currentDriveFile?.filePath
                              )
                            "
                          >
                            <img
                              :src="param_post_drop?.currentDriveFile?.filePath"
                            />
                          </a>
                        </label>
                      </div>
                    </div>
                  </div>

                  <p class="warnText" v-if="errors.img_mile">
                    {{ errors.img_mile }}
                  </p>
                  <p v-if="img_empty.currentDriveFile" class="warnText">此為必填欄位</p>

                  <p class="remindText">
                    檔案大小限制 3MB。<br />僅可上傳jpg, jpeg, png, gif
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- <div class="row_type">
          <p class="row_title">*是否經過高速公路</p>
          <div class="row_content">
            <div class="radio_box" :class="{ type_red: errors.isHighway }">
              <div class="radio_main">
                <label>
                  <Field
                    type="radio"
                    :value="true"
                    name="isHighway"
                    required
                    v-model="param_post_drop.isHighway"
                  />
                  <b />
                  是
                </label>
                <label>
                  <Field
                    type="radio"
                    :value="false"
                    name="isHighway"
                    required
                    v-model="param_post_drop.isHighway"
                  />
                  <b />
                  否
                </label>

                <span v-show="errors.isHighway" class="remind_text">
                  {{ errors.isHighway }}
                </span>
              </div>
            </div>
          </div>
        </div> -->

        <!-- <div class="row_type">
          <p class="row_title">*是否路邊停車</p>
          <div class="row_content">
            <div
              class="radio_box"
              :class="{ type_red: errors.isStreetParking }"
            >
              <div class="radio_main">
                <label>
                  <Field
                    type="radio"
                    :value="true"
                    name="isStreetParking"
                    required
                    v-model="param_post_drop.isStreetParking"
                  />
                  <b />
                  是
                </label>
                <label>
                  <Field
                    type="radio"
                    :value="false"
                    name="isStreetParking"
                    required
                    v-model="param_post_drop.isStreetParking"
                  />
                  <b />
                  否
                </label>

                <span v-show="errors.isStreetParking" class="remind_text">
                  {{ errors.isStreetParking }}
                </span>
              </div>
            </div>
          </div>
        </div> -->


        <div class="row_type">
          <p class="row_title">*車子外觀
            <p class="subRemind">
              (請上傳四張車子<br />不同角度拍攝)
            </p>
          </p>

          <div class="row_content break">
            <div class="box full">
              <div class="file_area">
                <div class="file_out">
                  <div
                    class="file_box"
                    :class="{ warnStyle: errors.img_carLook0 || img_empty.img_carLook0 }"
                  >
                    <div class="file_main">
                      <p class="name">
                        附檔
                        <b
                          v-if="param_post_drop?.carAppearanceFile[0]?.filePath"
                          @click="imgDelete(0)"
                        >
                          <ShowSvg name="close" />
                        </b>
                      </p>

                      <div>
                        <label>
                          <Field
                            type="file"
                            name="img_carLook0"
                            @change="imgUpload($event, 0)"
                            accept=".jpg,.jpeg,.png,.webp"
                          />

                          <p
                            v-if="!param_post_drop?.carAppearanceFile[0]?.filePath"
                          >
                            <span>選取圖片上傳</span>
                          </p>
                          <img
                            v-else
                            :src="param_post_drop?.carAppearanceFile[0]?.filePath"
                            alt="upload preview"
                          />

                          <!-- @click="
                              updateData.showImgEvent(
                                store.postLeaveParam.leaveFilePath
                              )
                            " -->
                          <a
                            v-else
                            href="javascript:;"
                            target="_blank"
                            class="useImg"
                            @click="
                              showImgEvent(
                                param_post_drop?.carAppearanceFile[0]?.filePath
                              )
                            "
                          >
                            <img
                              :src="param_post_drop?.carAppearanceFile[0]?.filePath"
                            />
                          </a>
                        </label>
                      </div>
                    </div>
                  </div>

                  <p class="warnText" v-if="errors.img_carLook0">
                    {{ errors.img_carLook0 }}
                  </p>
                  <p v-if="img_empty.img_carLook0" class="warnText">此為必填欄位</p>

                  <p class="remindText">
                    檔案大小限制 3MB。<br />僅可上傳jpg, jpeg, png, gif
                  </p>
                </div>
              </div>
            </div>
            <div class="box full">
              <div class="file_area">
                <div class="file_out">
                  <div
                    class="file_box"
                    :class="{ warnStyle: errors.img_carLook1 || img_empty.img_carLook1 }"
                  >
                    <div class="file_main">
                      <p class="name">
                        附檔
                        <b
                          v-if="param_post_drop?.carAppearanceFile[1]?.filePath"
                          @click="imgDelete(1)"
                        >
                          <ShowSvg name="close" />
                        </b>
                      </p>

                      <div>
                        <label>
                          <Field
                            type="file"
                            name="img_carLook1"
                            @change="imgUpload($event, 1)"
                            accept=".jpg,.jpeg,.png,.webp"
                          />

                          <p
                            v-if="!param_post_drop?.carAppearanceFile[1]?.filePath"
                          >
                            <span>選取圖片上傳</span>
                          </p>
                          <img
                            v-else
                            :src="param_post_drop?.carAppearanceFile[1]?.filePath"
                            alt="upload preview"
                          />

                          <!-- @click="
                              updateData.showImgEvent(
                                store.postLeaveParam.leaveFilePath
                              )
                            " -->
                          <a
                            v-else
                            href="javascript:;"
                            target="_blank"
                            class="useImg"
                            @click="
                              showImgEvent(
                                param_post_drop?.carAppearanceFile[1]?.filePath
                              )
                            "
                          >
                            <img
                              :src="param_post_drop?.carAppearanceFile[1]?.filePath"
                            />
                          </a>
                        </label>
                      </div>
                    </div>
                  </div>

                  <p class="warnText" v-if="errors.img_carLook1">
                    {{ errors.img_carLook1 }}
                  </p>
                  <p v-if="img_empty.img_carLook1" class="warnText">此為必填欄位</p>

                  <p class="remindText">
                    檔案大小限制 3MB。<br />僅可上傳jpg, jpeg, png, gif
                  </p>
                </div>
              </div>
            </div>
            <div class="box full">
              <div class="file_area">
                <div class="file_out">
                  <div
                    class="file_box"
                    :class="{ warnStyle: errors.img_carLook2 || img_empty.img_carLook2 }"
                  >
                    <div class="file_main">
                      <p class="name">
                        附檔
                        <b
                          v-if="param_post_drop?.carAppearanceFile[2]?.filePath"
                          @click="imgDelete(2)"
                        >
                          <ShowSvg name="close" />
                        </b>
                      </p>

                      <div>
                        <label>
                          <Field
                            type="file"
                            name="img_carLook2"
                            @change="imgUpload($event, 2)"
                            accept=".jpg,.jpeg,.png,.webp"
                          />

                          <p
                            v-if="!param_post_drop?.carAppearanceFile[2]?.filePath"
                          >
                            <span>選取圖片上傳</span>
                          </p>
                          <img
                            v-else
                            :src="param_post_drop?.carAppearanceFile[2]?.filePath"
                            alt="upload preview"
                          />

                          <!-- @click="
                              updateData.showImgEvent(
                                store.postLeaveParam.leaveFilePath
                              )
                            " -->
                          <a
                            v-else
                            href="javascript:;"
                            target="_blank"
                            class="useImg"
                            @click="
                              showImgEvent(
                                param_post_drop?.carAppearanceFile[2]?.filePath
                              )
                            "
                          >
                            <img
                              :src="param_post_drop?.carAppearanceFile[2]?.filePath"
                            />
                          </a>
                        </label>
                      </div>
                    </div>
                  </div>

                  <p class="warnText" v-if="errors.img_carLook2">
                    {{ errors.img_carLook2 }}
                  </p>
                  <p v-if="img_empty.img_carLook2" class="warnText">此為必填欄位</p>

                  <p class="remindText">
                    檔案大小限制 3MB。<br />僅可上傳jpg, jpeg, png, gif
                  </p>
                </div>
              </div>
            </div>
            <div class="box full">
              <div class="file_area">
                <div class="file_out">
                  <div
                    class="file_box"
                    :class="{ warnStyle: errors.img_carLook3 || img_empty.img_carLook3 }"
                  >
                    <div class="file_main">
                      <p class="name">
                        附檔
                        <b
                          v-if="param_post_drop?.carAppearanceFile[3]?.filePath"
                          @click="imgDelete(3)"
                        >
                          <ShowSvg name="close" />
                        </b>
                      </p>

                      <div>
                        <label>
                          <Field
                            type="file"
                            name="img_carLook3"
                            @change="imgUpload($event, 3)"
                            accept=".jpg,.jpeg,.png,.webp"
                          />

                          <p
                            v-if="!param_post_drop?.carAppearanceFile[3]?.filePath"
                          >
                            <span>選取圖片上傳</span>
                          </p>
                          <img
                            v-else
                            :src="param_post_drop?.carAppearanceFile[3]?.filePath"
                            alt="upload preview"
                          />

                          <!-- @click="
                              updateData.showImgEvent(
                                store.postLeaveParam.leaveFilePath
                              )
                            " -->
                          <a
                            v-else
                            href="javascript:;"
                            target="_blank"
                            class="useImg"
                            @click="
                              showImgEvent(
                                param_post_drop?.carAppearanceFile[3]?.filePath
                              )
                            "
                          >
                            <img
                              :src="param_post_drop?.carAppearanceFile[3]?.filePath"
                            />
                          </a>
                        </label>
                      </div>
                    </div>
                  </div>

                  <p class="warnText" v-if="errors.img_carLook3">
                    {{ errors.img_carLook3 }}
                  </p>
                  <p v-if="img_empty.img_carLook3" class="warnText">此為必填欄位</p>

                  <p class="remindText">
                    檔案大小限制 3MB。<br />僅可上傳jpg, jpeg, png, gif
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="row_type">
          <p class="row_title">*車子是否刮傷</p>
          <div class="row_content">
            <div class="radio_box" :class="{ type_red: errors.isScratch }">
              <div class="radio_main">
                <label>
                  <Field
                    type="radio"
                    :value="true"
                    name="isScratch"
                    required
                    v-model="param_post_drop.isScratch"
                  />
                  <b />
                  是
                </label>
                <label>
                  <Field
                    type="radio"
                    :value="false"
                    name="isScratch"
                    required
                    v-model="param_post_drop.isScratch"
                  />
                  <b />
                  否
                </label>

                <span v-show="errors.isScratch" class="remind_text">
                  {{ errors.isScratch }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div class="row_type">
          <div class="row_title">*油箱油量</div>
          <div class="row_content">
            <div class="radio_box" :class="{ type_red: errors.gasTankStatus }">
              <div class="radio_main">
                <label>
                  <Field
                    type="radio"
                    name="gasTankStatus"
                    value="01"
                    required
                    v-model="param_post_drop.gasTankStatus"
                  />
                  <b />
                  滿
                </label>

                <label v-for="item in dropdown_gasTank" :key="item.value">
                  <input
                    type="radio"
                    name="gasTankStatus"
                    :value="item.value"
                    required
                    v-model="param_post_drop.gasTankStatus"
                  />

                  <b />
                  {{ item.text }}
                </label>

                <span v-show="errors.gasTankStatus" class="remind_text">
                  {{ errors.gasTankStatus }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Form>

    <div class="btn_box jcc">
      <button
        type="submit"
        form="form_carRentDrop"
        class="btn yellow img_w16 l_size"
      >
        <ShowSvg name="send" />
        送出申請
      </button>

      <router-link :to="{ name: 'CarRentInsetList' }" class="btn gray l_size">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link>
    </div>
  </div>
</template>
