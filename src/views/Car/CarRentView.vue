<script setup>
import { ref, watch, onMounted, onUnmounted } from "vue";
import { onBeforeRouteLeave, useRoute, useRouter } from "vue-router";
import { computed } from "@vue/reactivity";
import { storeToRefs } from "pinia";

import { useStoreDropdowns } from "@/store/dropdowns";
import { useCarRentStore } from "@/store/rent/rent_car";
import { useCarStore } from "@/store/car";
import { useWorkflowRentStore } from "@/store/workflowItem/rent";
import { useFileStore } from "@/store/File";

import { routeInfo } from "@/assets/js/common";
import { useField } from "vee-validate";
import * as Yup from "yup";
import { format, dateFactory } from "@/assets/js/common.js";
import { useStoreLeave } from "@/store/leave";
import { useStoreEmployee } from "@/store/employee";
import { useStoreCompanyLeave } from "@/store/companyLeave";
import { useStoreAttendance } from "@/store/attendance";

import { getBase64, resetEvent } from "@/assets/js/common.js";

// 3rd party plugin
import { Form, Field } from "vee-validate";

import ShowSvg from "@/components/ShowSvg.vue";
import UserInformation from "@/components/UserInformation.vue";
import LightBox from "@/components/LightBox.vue";
import dayjs from "dayjs";

const props = defineProps({ title: String, isView: Boolean });

const router = useRouter();
const route = useRoute();

const routeLimit = computed(() => {
  return routeInfo.value.find((item) => item.menuName === "WorkflowItem_Rent");
});

const store_dropdown = useStoreDropdowns();
const { dropdown_car, dropdown_gasTank } = storeToRefs(store_dropdown);
const { getDropdownCar, getDropdownGasTank } = store_dropdown;

const store_car = useCarStore();
const { getCarTypeById } = store_car;
const { data_get: data_currentCar } = storeToRefs(store_car);

const store_rentCar = useCarRentStore();
const { param_post, param_post_setCar, data_get, param_getDropHistory, data_getDropHistory, param_putDropOffCarApply } =
  storeToRefs(store_rentCar);
const { getCarRent, getDropHistory, intParamGetDropHistory, postRentCarApplySetCar, intParamPostSetCar, intParamPutDropOffCarApply, putDropOffCarApplyAsync } = store_rentCar;

// 圖片 store
const store_file = useFileStore();
const { img_sizeErrMsg, img_sizeLimit, img_supported, img_typeErrMsg } = store_file;

const id_rent = Number(route.params.id);
const data_rent = ref({});
const data_drop = ref({});

// ======= 條件判斷整理 =======
// 是否為還車流程
const isDropOffFlow = computed(() => !!data_rent.value?.dropOffCarApply);

// 頁面為檢視還是編輯
const pageMode = computed(() => {
  return props.isView ? "view" : "approval";
});

// 是否可改車
const canEditCar = computed(() => {
  return pageMode.value === "approval" && !isDropOffFlow.value;
});

// 是否顯示審核按鈕
const canApproveAction = computed(() => {
  return pageMode.value === "approval";
});

// ====== 駁回欄位判斷 ======
const hasRejectRemark = computed(() => {
  const rentReject = data_rent.value?.rentWorkflowItemDetails?.some(
    (item) => !!item.rejectRemark
  );

  const dropReject = data_rent.value?.dropOffCarApply?.rentWorkflowItemDetails?.some(
    (item) => !!item.rejectRemark
  );

  return rentReject || dropReject;
});


onMounted(async () => {
  document.querySelector("body").classList.add("loading");

  param_getDropHistory.value.RentCarApplyId = id_rent;

  await Promise.all([
    getDropdownCar(),
    getCarRent(id_rent),
    getDropdownGasTank(),
    getDropHistory(),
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

  if (data_get.value.info.dropOffCarApply) {
    data_drop.value = data_get.value.info.dropOffCarApply;
    const { date: drop_date, time: drop_time } = _dateTrans(
      data_get.value.info.dropOffCarApply.dropOffTime
    );
    date_drop.value = drop_date;
    time_drop.value = drop_time;

    initDropOffFiles(data_get.value.info.dropOffCarApply);
  }

  // -------------------
  function _dateTrans(source) {
    const split = source.split("T");
    const timeSplit = split[1].split(":");

    return { date: split[0], time: `${timeSplit[0]}:${timeSplit[1]}` };
  }
}

onUnmounted(async () => {
  data_get.value = {};
  data_currentCar.value = {};
});

onBeforeRouteLeave((to, from) => {
  if (to.name !== "CarRentList") {
    sessionStorage.removeItem("paramGet_carRentList");
  }

  if (to.name !== "WorkflowItem_Rent") {
    sessionStorage.removeItem("paramGet_workflowItem_rent");
  }

  if (to.name !== "CarUsingList") {
    sessionStorage.removeItem("paramGet_carUsingList");
  }

});

const date_rentStart = ref();
const date_rentEnd = ref();
const time_rentStart = ref();
const time_rentEnd = ref();

const date_drop = ref();
const time_drop = ref();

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

// lightbox -------
const showLightBox = ref(false);
const message_error = ref("");

// history lightbox----------------
const showHistoryLightBox = ref(false);
const historyClick = () => {
  showHistoryLightBox.value = true;
};

// approve event----------------
const store_workflowRent = useWorkflowRentStore();
const { param_postReject, param_postApprove } = storeToRefs(store_workflowRent);
const { intParamPostReject, intParamPostApprove, postRentReject, postRentApprove } = store_workflowRent;
const isApprovalModalOpen = ref(false);
const {
  value: vee_value,
  errorMessage,
  validate,
  resetField,
} = useField("vee_test", Yup.string().required("此為必填欄位"));

const decision = ref("");

// 審核同意
const approveEvent = async () => {
  decision.value = "approve";
  document.querySelector("body").classList.add("loading");

  // 借車流程先配車
  if (!isDropOffFlow.value) {
    const dataSetCar = await setCarForRentApprove();

    if (!dataSetCar.status) {
      message_error.value = dataSetCar.errorMessage;
      showLightBox.value = true;
      document.querySelector("body").classList.remove("loading");
      return;
    }
  }

  if (isDropOffFlow.value) {
    // 還車頁面
    const approverDropOffItem = data_rent.value.dropOffCarApply.rentWorkflowItemDetails.find(item => item.isCurrentRole === true);
    param_postApprove.value.rentWorkflowItemDetailIds = [approverDropOffItem.rentWorkflowItemDetailId];

    const updateSuccess = await updateDropOffBeforeApprove();

    if (!updateSuccess) {
      document.querySelector("body").classList.remove("loading");
      return;
    }
  } else {
    // 借車頁面
    const approverRentCarItem = data_rent.value.rentWorkflowItemDetails.find(item => item.isCurrentRole === true);
    param_postApprove.value.rentWorkflowItemDetailIds = [approverRentCarItem.rentWorkflowItemDetailId];
    param_postApprove.value.carId = data_rent.value.carId; // 審核者可以改車型
  }

  const { data } = await postRentApprove();
  if (!data.status) {
    message_error.value = data.errorMessage;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("loading");
    return;
  }

  intParamPostApprove();
  document.querySelector("body").classList.remove("loading");
  isApprovalModalOpen.value = true;
};

// 審核駁回
const rejectEvent = () => {
  decision.value = "reject";
  isApprovalModalOpen.value = true;
};
const rejectConfirm = async () => {
  await validate();
  if (errorMessage.value) return;
  param_postReject.value.rejectRemark = vee_value.value;

  if (data_rent.value?.dropOffCarApply) {
    // 還車頁面
    const rejectDropOffCarItem = data_rent.value.dropOffCarApply.rentWorkflowItemDetails.find(item => item.isCurrentRole === true);
    param_postReject.value.rentWorkflowItemDetailIds = [rejectDropOffCarItem.rentWorkflowItemDetailId];
  } else {
    // 借車頁面
    const rejectRentCarItem = data_rent.value.rentWorkflowItemDetails.find(item => item.isCurrentRole === true);
    param_postReject.value.rentWorkflowItemDetailIds = [rejectRentCarItem.rentWorkflowItemDetailId];
  }

  document.querySelector("body").classList.add("loading");

  const { data } = await postRentReject();
  if (data.status) {
  } else {
    message_error.value = data.errorMessage;
    isApprovalModalOpen.value = false;
    showLightBox.value = true;
    document.querySelector("body").classList.remove("loading");
    return;
  }
  intParamPostReject();

  document.querySelector("body").classList.remove("loading");

  isApprovalModalOpen.value = false;
  decision.value = "";
  resetField();
  router.push({ name: "WorkflowItem_Rent" });
};
const rejectClose = () => {
  isApprovalModalOpen.value = false;
  decision.value = "";
  resetField();
};

// 配車流程
const setCarForRentApprove = async () => {
  param_post_setCar.value.rentCarApplyId = data_rent.value.rentCarApplyId;
  param_post_setCar.value.carId = data_rent.value.carId;
  const { data } = await postRentCarApplySetCar();
  intParamPostSetCar();
  return data;
};

watch(
  () => data_rent.value.carId,
  async (newCarId, oldCarId) => {
    if (!canEditCar.value) return;
    if (!newCarId || newCarId === oldCarId) return;
    await getCarTypeById(newCarId);
  }
);

// 還車編輯資料處理
const setDropOffEditPayload = () => {
  param_putDropOffCarApply.value.rentCarApplyId = data_rent.value.rentCarApplyId;
  param_putDropOffCarApply.value.dropOffCarApplyId = data_drop.value.dropOffCarApplyId;
  param_putDropOffCarApply.value.dropOffTime = `${date_drop.value}T${time_drop.value}:00`;
  param_putDropOffCarApply.value.currentDrive = Number(data_drop.value.currentDrive) || 0;
  param_putDropOffCarApply.value.isScratch = data_drop.value.isScratch;
  param_putDropOffCarApply.value.gasTankStatus = data_drop.value.gasTankStatus;

  // 公里數圖檔：沒改圖時只帶原本 fileId
  param_putDropOffCarApply.value.currentDriveFile = {
    baseString: dropOffFiles.value.currentDriveFile.baseString || "",
    fileExtension: dropOffFiles.value.currentDriveFile.fileExtension || "",
    oriFileName: dropOffFiles.value.currentDriveFile.oriFileName || "",
    fileId: dropOffFiles.value.currentDriveFile.fileId || 0,
  };

  // 車子外觀圖檔：沒改圖時只帶原本 fileId
  param_putDropOffCarApply.value.carAppearanceFile =
    dropOffFiles.value.carAppearanceFile.map((item) => ({
      baseString: item.baseString || "",
      fileExtension: item.fileExtension || "",
      oriFileName: item.oriFileName || "",
      fileId: item.fileId || 0,
    }));
};
// 還車編輯送出
const updateDropOffBeforeApprove = async () => {
  setDropOffEditPayload();

  const res = await putDropOffCarApplyAsync();

  if (!res?.data?.status) {
    message_error.value = res?.data?.errorMessage || "還車資料更新失敗";
    showLightBox.value = true;
    return false;
  }

  intParamPutDropOffCarApply();
  return true;
};

// 用於處理圖片編輯
const dropOffFiles = ref({
  currentDriveFile: {
    originalFileId: 0,
    fileId: 0,
    filePath: "",
    baseString: "",
    fileExtension: "",
    oriFileName: "",
    isDeleted: false,
    isChanged: false,
  },
  carAppearanceFile: [],
});

// 圖片初始化
function initDropOffFiles(dropOffData) {
  dropOffFiles.value.currentDriveFile = {
    originalFileId: dropOffData.currentDriveFileId || 0,
    fileId: dropOffData.currentDriveFileId || 0,
    filePath: dropOffData.currentDriveFilePath || "",
    baseString: "",
    fileExtension: "",
    oriFileName: "",
    isDeleted: false,
    isChanged: false,
  };

  dropOffFiles.value.carAppearanceFile = (dropOffData.carAppearanceFiles || []).map((item) => ({
    originalFileId: item.carAppearanceFileId || 0,
    fileId: item.carAppearanceFileId || 0,
    filePath: item.carAppearanceFilePath || "",
    baseString: "",
    fileExtension: "",
    oriFileName: "",
    isDeleted: false,
    isChanged: false,
  }));
}

// 公里圖處理上傳處理
const uploadCurrentDriveFile = async (event) => {
  const file = event?.target?.files?.[0];
  if (!file) return;

  const extension = file.name.split(".").at(-1)?.toLowerCase();

  if (file.size > img_sizeLimit) {
    message_error.value = img_sizeErrMsg;
    showLightBox.value = true;
    event.target.value = "";
    return;
  }

  if (!img_supported.includes(extension)) {
    message_error.value = img_typeErrMsg;
    showLightBox.value = true;
    event.target.value = "";
    return;
  }

  dropOffFiles.value.currentDriveFile = {
    ...dropOffFiles.value.currentDriveFile,
    fileId: dropOffFiles.value.currentDriveFile.originalFileId || 0,
    filePath: URL.createObjectURL(file),
    baseString: await getBase64(file),
    fileExtension: `.${extension}`,
    oriFileName: file.name,
    isDeleted: false,
    isChanged: true,
  };

  event.target.value = "";
};
// 移除
const removeCurrentDriveFile = () => {
  dropOffFiles.value.currentDriveFile = {
    ...dropOffFiles.value.currentDriveFile,
    fileId: 0,
    filePath: "",
    baseString: "",
    fileExtension: "",
    oriFileName: "",
    isDeleted: true,
    isChanged: false,
  };
};

// 外觀圖上傳處理
const uploadCarAppearanceFile = async (event, index) => {
  const file = event?.target?.files?.[0];
  if (!file) return;

  const extension = file.name.split(".").at(-1)?.toLowerCase();

  if (file.size > img_sizeLimit) {
    message_error.value = img_sizeErrMsg;
    showLightBox.value = true;
    event.target.value = "";
    return;
  }

  if (!img_supported.includes(extension)) {
    message_error.value = img_typeErrMsg;
    showLightBox.value = true;
    event.target.value = "";
    return;
  }

  const target = dropOffFiles.value.carAppearanceFile[index];

  dropOffFiles.value.carAppearanceFile[index] = {
    ...target,
    fileId: target.originalFileId || 0,
    filePath: URL.createObjectURL(file),
    baseString: await getBase64(file),
    fileExtension: `.${extension}`,
    oriFileName: file.name,
    isDeleted: false,
    isChanged: true,
  };

  event.target.value = "";
};
// 移除
const removeCarAppearanceFile = (index) => {
  const target = dropOffFiles.value.carAppearanceFile[index];

  dropOffFiles.value.carAppearanceFile[index] = {
    ...target,
    fileId: 0,
    filePath: "",
    baseString: "",
    fileExtension: "",
    oriFileName: "",
    isDeleted: true,
    isChanged: false,
  };
};

// 看圖
const showImgEvent = (url) => {
  const newWindow = window.open("", "_blank");

  if (!newWindow) return;

  newWindow.document.open();
  newWindow.document.write(`
        <html>
            <head>
                <style>
                    html, body {
                        margin: 0;
                        width: 100%;
                        height: 100%;
                        background: #000;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    }
                    img {
                        max-width: 100%;
                        max-height: 100%;
                    }
                </style>
            </head>
            <body>
                <img src="${url}" />
            </body>
        </html>
    `);
  newWindow.document.close();
};

</script>

<template>
  <div class="content_box">
    <UserInformation />

    <!-- 歷史簽核進度 -->
    <LightBox :lightBoxSwitch="showHistoryLightBox">
      <p class="out_title mt_0rem">簽核進度</p>

      <div class="table_box">
        <table>
          <thead>
            <tr>
              <th class="tc w_200">
                <span>申請時間</span>
              </th>

              <th class="tc">
                <span>簽核角色</span>
              </th>

              <th class="tc">
                <span>簽核者</span>
              </th>

              <th class="w_200 tc">
                <span>簽核時間</span>
              </th>

              <th class="tc w_100">
                <span>簽核</span>
              </th>

              <th class="min_w_120">
                <span>駁回原因</span>
              </th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="(item, index) in data_getDropHistory?.infos" :key="item.rentCarApplyId">
              <td data-name="申請時間" class="tc c_focus">
                {{ dayjs(item.applyDate).format("YYYY/MM/DD HH:mm") }}
              </td>
              <td data-name="簽核角色" class="tc">{{ item.flowRoleName }}</td>
              <td data-name="簽核者" class="tc">{{ item.employeeName }}</td>

              <td data-name="簽核時間" class="tc">
                {{ dayjs(item.dropOffTime).format("YYYY/MM/DD HH:mm") }}
              </td>
              <td data-name="簽核" class="nowrap flow tc" :class="item.isApprove ? 'green' : 'red'">
                <span class="status mx_auto" :class="item.isApprove ? 'green' : 'red'">{{ item.dropOffStatusName
                }}</span>
              </td>

              <td data-name="駁回原因">{{ item.rejectRemark }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="btn_box jcc">
        <button type="button" class="btn gray l_size" @click="showHistoryLightBox = false">
          關閉
        </button>
      </div>
    </LightBox>

    <!-- 簽核同意視窗 -->
    <LightBox :lightBoxSwitch="isApprovalModalOpen" class="small">
      <template v-if="decision === 'approve'">
        <div class="light_remind_text normal">
          <p><img src="@/assets/img/icon/check-mark.svg" /></p>
          <p>簽核同意成功</p>
        </div>

        <div class="btn_box jcc">
          <button class="btn deep l_size long_size" @click="isApprovalModalOpen = false, decision = '', $router.go(-1)">
            返回列表
          </button>
        </div>
      </template>

      <template v-else-if="decision === 'reject'">
        <div class="light_remind_text normal">
          <p><img src="@/assets/img/icon/warning.svg" /></p>
          <div class="light_box_title">簽核駁回</div>

          <div class="textarea_box full" :class="{ type_red: errorMessage }">
            <label>
              <textarea name="overtimeRemark" cols="30" rows="10" f v-model="vee_value" maxlength="200" />

              <b class="title">駁回理由</b>
              <span class="textCount"> {{ vee_value?.length ?? 0 }} / 200</span>

              <span class="remind_text" v-show="errorMessage">
                {{ errorMessage }}
              </span>
            </label>
          </div>
        </div>
        <div class="btn_box jcc">
          <button class="btn pink l_size" @click="rejectConfirm()">駁回</button>
          <button class="btn gray l_size" @click="rejectClose()">取消</button>
        </div>
      </template>
    </LightBox>

    <!-- 錯誤視窗 -->
    <LightBox :lightBoxSwitch="showLightBox" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ message_error }}
        </p>
      </div>
      <div class="btn_box jcc">
        <a href="javascript:;" class="btn deep l_size long_size" @click="(showLightBox = false), (message_error = '')">
          關閉
        </a>
      </div>
    </LightBox>

    <!-- 借還資料 -->
    <p class="out_title">{{ title }}</p>
    <Form class="content_main" id="form_addCarRent" name="form_addCarRent">
      <div class="label_form">
        <!-- 開始 / 結束時間 -->
        <div class="row_type stop_event">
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

        <div class="row_type stop_event">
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
        <div class="row_type" :class="{ stop_event: !canEditCar }">
          <div class="row_title d_rwd_none">*選擇車輛</div>
          <div class="row_content c2 break gap_small">
            <div class="select_box">
              <label class="select_main">
                <Field as="select" name="carId" required v-model="data_rent.carId">
                  <option value="">-- --</option>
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
        <div class="row_type stop_event">
          <div class="row_title d_rwd_none">*申請說明</div>

          <div class="row_content">
            <div class="textarea_box full">
              <label>
                <textarea as="textarea" cols="30" rows="10" v-model="data_rent.applyRemark" maxlength="200"></textarea>

                <b class="title">申請說明 </b>

                <span class="textCount">
                  {{ data_rent.applyRemark?.length ?? 0 }} / 200
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </Form>

    <!-- 異常回報資料 -->
    <template v-if="data_rent?.carAbnormal || data_rent?.carAbnormalFiles?.length > 0">
      <p class="out_title">車況異常回報</p>
      <Form class="content_main" id="form_carAbnormal" name="form_carAbnormal">
        <div class="label_form">
          <!-- 異常回報 -->
          <div class="row_type stop_event">
            <div class="row_title d_rwd_none">填寫資料不符內容</div>
            <div class="row_content">
              <div class="textarea_box full">
                <label>
                  <textarea as="textarea" cols="30" rows="10" v-model="data_rent.carAbnormal"
                    maxlength="200"></textarea>
                </label>
              </div>
            </div>
          </div>
          <!-- 車子外觀 -->
          <div class="row_type">
            <p class="row_title">車子外觀</p>
            <div class="row_content wrap carRentView_carAppearance">
              <div class="box" v-for="(dataUrl, index) in data_rent.carAbnormalFiles" :key="index">
                <div class="file_area">
                  <div class="file_out">
                    <div class="file_box">
                      <div class="file_main">
                        <p class="name">附檔</p>
                        <div>
                          <label>
                            <input type="file" name="fileInput" disabled accept=".jpg,.jpeg,.png,.gif,.pdf" />
                            <a :href="dataUrl" target="_blank" class="useImg">
                              <img class="showImg" :src="dataUrl" />
                            </a>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Form>
    </template>

    <!-- 簽核進度 -->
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
            <tr v-for="(item, id) in data_rent?.rentWorkflowItemDetails" :key="item.flowRoleId">
              <td class="status rwd_line_fix" :class="item.isApprove !== null
                ? 'computed'
                : data_rent?.rentWorkflowItemDetails[id - 1]?.isApprove ===
                  true
                  ? 'edit'
                  : 'none'
                " :data-id="id">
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
              <td class="nowrap flow tc" :class="item.isApprove ? 'green' : 'red'">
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

    <!-- 轉換人員 -->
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
            <tr v-for="(item, id) in data_rent?.rentCarDrivers" :key="item.drivingStartTime">
              <td class="status rwd_line_fix computed" :data-id="id">
                <b></b>
              </td>
              <td class="nowrap flow_role">{{ id !== data_rent?.rentCarDrivers.length - 1 ? "駕駛人員" : item.drivingEndTime
                ? "還車人員" : "駕駛人員" }}</td>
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

    <!-- 還車資料 -->
    <template v-if="data_rent?.dropOffCarApply">
      <Form class="content_main" :class="{ stop_event: route.name !== 'CarRentEdit' }" id="form_carRentDrop"
        name="form_carRentDrop">
        <div class="label_form">
          <!-- 歸還日期時間 -->
          <div class="row_type">
            <div class="row_title d_rwd_none">*歸還時間</div>
            <div class="row_content c3">
              <div class="text_box">
                <label class="text_main">
                  <input type="text" v-model="date_drop" required />
                  <b class="title">歸還日期</b>
                </label>
              </div>
              <div class="text_box">
                <label class="text_main">
                  <input type="text" v-model="time_drop" required />
                  <b class="title">歸還時間</b>
                </label>
              </div>
            </div>
          </div>

          <!-- 公里數 -->
          <div class="row_type">
            <div class="row_title">*公里數</div>
            <div class="text_box">
              <label class="text_main">
                <input type="text" v-model="data_drop.currentDrive" required />
                <b class="title">公里數</b>
              </label>
            </div>
          </div>

          <!-- 附檔 -->
          <div class="row_type">
            <p class="row_title d_rwd_none">公里數圖檔</p>
            <div class="row_content break">
              <div class="box full">
                <div class="file_area">
                  <div class="file_out">
                    <div class="file_box">
                      <div class="file_main">
                        <p class="name">
                          附檔
                          <b v-if="dropOffFiles.currentDriveFile.filePath" @click="removeCurrentDriveFile">
                            <ShowSvg name="close" />
                          </b>
                        </p>

                        <div>
                          <label>
                            <input type="file" accept=".jpg,.jpeg,.png,.gif,.webp" @change="uploadCurrentDriveFile" />

                            <p v-if="!dropOffFiles.currentDriveFile.filePath">
                              <span>選取圖片上傳</span>
                            </p>

                            <a v-else href="javascript:;" class="useImg event_all"
                              @click="showImgEvent(dropOffFiles.currentDriveFile.filePath)">
                              <img :src="dropOffFiles.currentDriveFile.filePath" />
                            </a>
                          </label>
                        </div>
                      </div>
                    </div>

                    <p class="remindText">
                      檔案大小限制 3MB。<br />僅可上傳 jpg、jpeg、png、gif、webp
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- <div class="row_type">
            <p class="row_title d_rwd_none">*公里數圖檔</p>
            <div class="row_content break">
              <div class="box full">
                <div class="file_area">
                  <div class="file_out">
                    <div class="file_box">
                      <div class="file_main">
                        <p class="name">附檔</p>
                        <div>
                          <label>
                            <input type="file" name="fileInput"
                              accept=".jpg,.jpeg,.png,.gif,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.ppsx,.pdf,.txt,.pst,.scv,.xml" />
                            <a :href="data_drop.currentDriveFilePath" target="_blank" class="useImg event_all">
                              <img :src="data_drop.currentDriveFilePath" />
                            </a>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div> -->

          <!-- 車子外觀 -->
          <div class="row_type">
            <p class="row_title d_rwd_none">車子外觀</p>
            <div class="row_content wrap">
              <div class="box" v-for="(img, index) in dropOffFiles.carAppearanceFile"
                :key="`${img.originalFileId}-${index}`">
                <div class="file_area">
                  <div class="file_out">
                    <div class="file_box">
                      <div class="file_main">
                        <p class="name">
                          附檔
                          <b v-if="img.filePath" @click="removeCarAppearanceFile(index)">
                            <ShowSvg name="close" />
                          </b>
                        </p>

                        <div>
                          <label>
                            <input type="file" accept=".jpg,.jpeg,.png,.gif,.webp"
                              @change="uploadCarAppearanceFile($event, index)" />

                            <p v-if="!img.filePath">
                              <span>選取圖片上傳</span>
                            </p>

                            <a v-else href="javascript:;" class="useImg event_all" @click="showImgEvent(img.filePath)">
                              <img :src="img.filePath" />
                            </a>
                          </label>
                        </div>
                      </div>
                    </div>

                    <p class="remindText">
                      檔案大小限制 3MB。<br />僅可上傳 jpg、jpeg、png、gif、webp
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- <div class="row_type">
            <p class="row_title d_rwd_none">*車子外觀</p>
            <div class="row_content wrap">
              <div class="box" v-for="(img, index) in data_drop.carAppearanceFiles" :key="index">
                <div class="file_area">
                  <div class="file_out">
                    <div class="file_box">
                      <div class="file_main">
                        <p class="name">附檔</p>
                        <div>
                          <label>
                            <input type="file" name="fileInput"
                              accept=".jpg,.jpeg,.png,.gif,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.ppsx,.pdf,.txt,.pst,.scv,.xml" />
                            <a :href="img.carAppearanceFilePath" target="_blank" class="useImg event_all">
                              <img :src="img.carAppearanceFilePath" />
                            </a>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div> -->

          <!-- 是否刮傷 -->
          <div class="row_type">
            <p class="row_title">*車子是否刮傷</p>
            <div class="row_content">
              <div class="radio_box">
                <div class="radio_main">
                  <label>
                    <input type="radio" :value="true" required v-model="data_drop.isScratch" />
                    <b />
                    是
                  </label>

                  <label>
                    <input type="radio" :value="false" required v-model="data_drop.isScratch" />
                    <b />
                    否
                  </label>
                </div>
              </div>
            </div>
          </div>

          <!-- 油量 -->
          <div class="row_type">
            <div class="row_title">*油箱油量</div>
            <div class="row_content">
              <div class="radio_box">
                <div class="radio_main">
                  <label v-for="item in dropdown_gasTank" :key="item.value">
                    <input type="radio" :value="item.value" required v-model="data_drop.gasTankStatus" />

                    <b />
                    {{ item.text }}
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Form>

      <template v-if="data_rent?.dropOffCarApply?.rentWorkflowItemDetails?.length">
        <div class="out_title d_flex jcsb">
          <p class="">簽核進度</p>

          <button v-if="data_getDropHistory?.infos?.length" type="button" class="btn gray" @click="historyClick()">
            歷史簽核進度
          </button>
        </div>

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
              <tr v-for="(item, id) in data_rent?.dropOffCarApply
                ?.rentWorkflowItemDetails" :key="id">
                <td class="status rwd_line_fix" :class="item.isApprove !== null
                  ? 'computed'
                  : data_rent?.dropOffCarApply?.rentWorkflowItemDetails[
                    id - 1
                  ]?.isApprove === true
                    ? 'edit'
                    : 'none'
                  " :data-id="id">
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
                <td class="nowrap flow tc" :class="item.isApprove ? 'green' : 'red'">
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
    </template>

    <!-- 底部按鈕 -->
    <div class="btn_box jcc three">
      <button type="button" class="btn gray l_size" @click="$router.go(-1)">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </button>
      <a v-if="canApproveAction" href="javascript:;" class="btn search l_size img_w16" @click="approveEvent()">
        <ShowSvg name="check"></ShowSvg>
        簽核同意
      </a>
      <a v-if="canApproveAction" href="javascript:;" class="btn pink l_size img_w16" @click="rejectEvent()">
        <ShowSvg name="delete"></ShowSvg>
        簽核駁回
      </a>
    </div>
  </div>
</template>
