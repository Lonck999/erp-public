<script setup>
import { useRoute, useRouter } from "vue-router";
import UserInformation from "@/components/UserInformation.vue";
import UseSvg from "@/components/ShowSvg.vue";
import { useStoreDealerContract } from "@/store/dealerContract";
import { useStoreDropdowns } from "@/store/dropdowns";
import { ref, onMounted, onUnmounted } from "vue";
import { computed } from "@vue/reactivity";
import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import LightBox from "@/components/LightBox.vue";
import { format, getBase64 } from "@/assets/js/common.js";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";

const props = defineProps({
  title: {
    type: String,
  },
});

const route = useRoute();
const router = useRouter();
const store = useStoreDealerContract();
const storeDropdowns = useStoreDropdowns();
const remindLightBoxSwitch = ref(false);
const successLightBoxSwitch = ref(false);
const oriFiles = ref([]);
const oriContract = ref([]);
const files = ref([
  {
    fileName: "",
    fileString: "",
  },
]);
const goalsCount = computed(() => {
  let res = 0;
  contract.value.forEach((item) => {
    if (item.goals !== null) res += item.goals;
  });
  return res;
});
const contract = ref([
  {
    contractStartDate: "",
    contractEndDate: "",
    isMain: true,
    dealerContractGoalDetails: [],
    goals: null,
    companyProductId: null,
  },
]);
const subContract = ref([
  [
    {
      contractStartDate: "",
      contractEndDate: "",
      isMain: false,
      dealerContractGoalDetails: [],
      goals: null,
      companyProductId: null,
    },
  ],
]);

onUnmounted(() => {
  // 該事件在跳轉時執行
  const whitelist = [
    "DealerManagementList",
    "DealerManagementEdit",
    "DealerManagementAdd",
    "ContractManagementList",
    "ContractManagementEdit",
    "ContractManagementAdd",
  ];
  // 設置白名單，訪問以下的名稱就可以保留搜尋條件
  if (
    whitelist.indexOf(router.options.history.state.current.split("/")[1]) === -1
  ) {
    sessionStorage.removeItem("storeData");
    // 跳轉到非白名單的頁面，移除儲存的搜尋條件
  }
});

const render = async () => {
  const proId = new Set();
  const changeDerails = (data) => {
    return data.map((item, id) => {
      return item.companyProductTypeId;
    });
  };
  document.querySelector("body").classList.add("loading");
  store.$reset();
  storeDropdowns.$reset();

  store.putDealerContractParam.dealerId = parseInt(route.params.dealerId);
  store.putDealerContractParam.dealerContractId = parseInt(
    route.params.dealerContractId
  );
  store.getSingleDealerContractParam.dealerContractId = parseInt(
    route.params.dealerContractId
  );
  storeDropdowns.companyProductsParam.companyId = 5;
  files.value = [];
  updateData.value.team = [];

  await Promise.all([
    storeDropdowns.actionGetDealerEmployeesAsync(),
    storeDropdowns.actionGetCompanyProductsAsync(),
    store.actionGetSingleDealerContractAsync(),
  ]);

  for (let i in store.resultSingleDealerContractData.info) {
    if (
      i === "contractStartDate" ||
      i === "contractEndDate" ||
      i === "employeeId"
    ) {
      store.putDealerContractParam[i] =
        store.resultSingleDealerContractData.info[i];
    }

    if (i === "dealerContractFiles") {
      const isImgJudge = [".jpg", ".jpeg", ".png", ".gif"];
      store.resultSingleDealerContractData.info.dealerContractFiles.forEach(
        (item) => {
          files.value.push({
            fileName: item.oriFileName,
            fileString: item.filePath,
            dealerContractFileId: item.dealerContractFileId,
          });
          updateData.value.team.push({
            fileTypeStop: false,
            fileSizeStop: false,
            isImg: isImgJudge.includes(item.fileExtension),
            isPdf: item.fileExtension === ".pdf",
            fileUrl: item.filePath,
          });
        }
      );
      oriFiles.value = JSON.parse(
        JSON.stringify(
          store.resultSingleDealerContractData.info.dealerContractFiles
        )
      );
    }

    if (i === "dealerContractGoals") {
      oriContract.value = structuredClone(
        store.resultSingleDealerContractData.info[i]
      );

      const newContract = [];
      const newSubContract = [];
      let isNoSort = store.resultSingleDealerContractData.info[i].find(
        (item) => item.sort === null
      );

      if (isNoSort) {
        const isMain = store.resultSingleDealerContractData.info[i].filter(
          (item, id) => item.isMain
        );
        const isNoMain = store.resultSingleDealerContractData.info[i].filter(
          (item, id) => !item.isMain
        );
        if (isNoMain.length) {
          isMain.forEach((item, id) => {
            item.sort = id;

            isNoMain.forEach((secItem, secId) => {
              if (
                secItem.contractStartDate === item.contractStartDate &&
                secItem.contractEndDate === item.contractEndDate
              ) {
                secItem.sort = id;
              }
            });
          });
        } else {
          isMain.forEach((item, id) => {
            item.sort = id;

            store.resultSingleDealerContractData.info[i].push({
              contractStartDate: item.contractStartDate,
              contractEndDate: item.contractEndDate,
              isMain: false,
              goals: null,
              companyProductId: null,
              dealerContractGoalDetails: [],
              sort: id,
            });
          });
        }
      }

      store.resultSingleDealerContractData.info[i].forEach((item, id) => {
        proId.add(item.companyProductId);
        if (item.isMain) {
          newContract.push({
            contractStartDate: item.contractStartDate,
            contractEndDate: item.contractEndDate,
            isMain: true,
            goals: item.goals,
            companyProductId: item.companyProductId,
            dealerContractGoalDetails: changeDerails(
              item.dealerContractGoalDetails
            ),
            sort: item.sort,
          });

          if (
            !store.resultSingleDealerContractData.info[i].find(
              (finItem, finId) => finItem.sort === item.sort && !finItem.isMain
            )
          ) {
            if (!newSubContract[id]) newSubContract[id] = [];
            newSubContract[id].push({
              contractStartDate: item.contractStartDate,
              contractEndDate: item.contractEndDate,
              isMain: false,
              goals: null,
              companyProductId: null,
              dealerContractGoalDetails: [],
              sort: item.sort,
            });
          }

          if (!newSubContract[id]) newSubContract[id] = [];
        } else {
          const index = store.resultSingleDealerContractData.info[i].findIndex(
            (findItem, findId) => findItem.sort === item.sort
          );

          newSubContract[index].push({
            contractStartDate: item.contractStartDate,
            contractEndDate: item.contractEndDate,
            isMain: false,
            goals: item.goals,
            companyProductId: item.companyProductId,
            dealerContractGoalDetails: changeDerails(
              item.dealerContractGoalDetails
            ),
            sort: item.sort,
          });
        }
      });
      contract.value = newContract;
      subContract.value = newSubContract;
    }
  }

  await Promise.all(
    [...proId].map((item) =>
      storeDropdowns.actionDropdownCompanyProductTypesAsync(item)
    )
  );

  document.querySelector("body").classList.remove("loading");
};

const getTypes = async (id) => {
  if (storeDropdowns.productMap.has(id)) return;
  await storeDropdowns.actionDropdownCompanyProductTypesAsync(id);
};

onMounted(async () => {
  await render();
});

// 送資料
const sendApi = async () => {
  document.querySelector("body").classList.add("loading");

  store.putDealerContractParam.dealerContractFiles =
    store.putDealerContractParam.dealerContractFiles.filter(
      (item) => item.baseString.substring(0, 4) !== "http"
    );

  oriFiles.value.filter((item) => {
    if (
      !files.value.find(
        (findItem) =>
          item.dealerContractFileId === findItem.dealerContractFileId
      )
    ) {
      store.putDealerContractParam.deleteDealerContractFiles.push(
        item.dealerContractFileId
      );
    }
  });

  const mixData = structuredClone(contract.value);

  subContract.value.forEach((data, id) => {
    data.forEach((secData, secId) => {
      if (!secData.companyProductId || !secData.goals) return;
      mixData.push({
        contractStartDate: contract.value[id].contractStartDate,
        contractEndDate: contract.value[id].contractEndDate,
        isMain: false,
        dealerContractGoalDetails: [...secData.dealerContractGoalDetails],
        goals: secData.goals,
        companyProductId: secData.companyProductId,
        sort: secData.sort,
      });
    });
  });

  store.putDealerContractParam.dealerContractGoals = mixData;

  await store.actionPutDealerContractAsync();

  if (store.resultErrorMessage !== "") {
    document.querySelector("body").classList.remove("loading");
    return (remindLightBoxSwitch.value = true);
  } else {
    router.go(-1);
  }

  document.querySelector("body").classList.remove("loading");
};

const onSubmit = (values) => {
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
  } else {
    const judgeGoals = () => {
      const timeRecord = [];
      let res = "00"; // 00 => 通過; 01 => 欄位有缺少; 02 => 目標日期超出合約日期; 03 => 時間重複;
      contract.value.forEach((item) => {
        if (res === "03") return;
        for (let i in item) {
          if (item[i] === null || item[i] === "" || item[i].length === 0) {
            res = "01";
            return;
          }

          if (i === "contractStartDate") {
            item[i] = new Date(item[i]).toLocaleDateString();
            if (
              !(
                new Date(item[i]).getTime() >=
                  new Date(
                    store.putDealerContractParam.contractStartDate
                  ).getTime() &&
                new Date(item[i]).getTime() <=
                  new Date(
                    store.putDealerContractParam.contractEndDate
                  ).getTime()
              )
            ) {
              res = "02";
              return;
            }
          }

          if (i === "contractEndDate") {
            item[i] = new Date(item[i]).toLocaleDateString();
            if (
              !(
                new Date(item[i]).getTime() >=
                  new Date(
                    store.putDealerContractParam.contractStartDate
                  ).getTime() &&
                new Date(item[i]).getTime() <=
                  new Date(
                    store.putDealerContractParam.contractEndDate
                  ).getTime()
              )
            ) {
              res = "02";
              return;
            }
          }
        }

        if (timeRecord.length > 0) {
          const overlap = timeRecord.some((timeItem) => {
            // 檢查是否有開始時間早於或等於已存在記錄的結束時間，且結束時間晚於或等於已存在記錄的開始時間
            const startTime = new Date(item.contractStartDate).getTime();
            const endTime = new Date(item.contractEndDate).getTime();
            const existingStartTime = timeItem[0];
            const existingEndTime = timeItem[1];

            // 檢查每一筆的時間不可重複
            const timeOverlap =
              (startTime >= existingStartTime &&
                startTime <= existingEndTime) ||
              (endTime >= existingStartTime && endTime <= existingEndTime) ||
              (startTime <= existingStartTime && endTime >= existingEndTime);

            return timeOverlap;
          });

          if (overlap) {
            res = "03";
          }
        }

        // 如果沒有重疊，則將此筆資料加入 timeRecord
        timeRecord.push([
          new Date(item.contractStartDate).getTime(),
          new Date(item.contractEndDate).getTime(),
        ]);
      });
      return res;
    };

    if (store.putDealerContractParam.contractStartDate) {
      store.putDealerContractParam.contractStartDate = new Date(
        store.putDealerContractParam.contractStartDate
      ).toLocaleDateString();
    }

    if (store.putDealerContractParam.contractEndDate) {
      store.putDealerContractParam.contractEndDate = new Date(
        store.putDealerContractParam.contractEndDate
      ).toLocaleDateString();
    }

    const judgeGoalsRes = judgeGoals();

    if (judgeGoalsRes === "00") {
      store.resultErrorMessage = "";
    } else if (judgeGoalsRes === "01") {
      store.resultErrorMessage = "請完整填寫年度目標";
      remindLightBoxSwitch.value = true;
      return;
    } else {
      store.resultErrorMessage = "年度目標必須在合約日期內";
      remindLightBoxSwitch.value = true;
      return;
    }

    if (files.value.find((item) => item.fileString)) {
      store.putDealerContractParam.dealerContractFiles = [];
      files.value = files.value.filter((item) => item.fileString);
      updateData.value.team = updateData.value.team.filter(
        (item) => item.fileUrl
      );
      files.value.forEach((item) => {
        store.putDealerContractParam.dealerContractFiles.push({
          baseString: item.fileString,
          fileExtension: item.fileName.split(".").at(-1),
          oriFileName: item.fileName.split(".").shift(),
        });
      });

      sendApi();
    } else {
      store.resultErrorMessage = "請上傳至少一個附檔";
      remindLightBoxSwitch.value = true;
    }
  }
};

const schema = computed(() => {
  return Yup.object().shape({
    contractStartDate: Yup.mixed().test(
      "contractStartDate",
      "此為必填欄位",
      (value) => value
    ),
    contractEndDate: Yup.mixed().test(
      "contractEndDate",
      "此為必填欄位",
      (value) => value
    ),
    employeeId: Yup.mixed().test(
      "employeeId",
      "此為必填欄位",
      (value) => value
    ),
  });
});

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

const updateData = ref({
  team: [
    {
      fileTypeStop: false,
      fileSizeStop: false,
      isImg: false,
      isPdf: false,
      fileUrl: "",
    },
  ],
  eventTarget: null,
  updateEvent: async (event, id) => {
    const fileLimit = [
      "jpg",
      "jpeg",
      "png",
      "gif",
      "doc",
      "docx",
      "xls",
      "xlsx",
      "ppt",
      "pptx",
      "ppsx",
      "pdf",
      "txt",
      "pst",
      "scv",
      "xml",
    ];
    const isImgJudge = ["jpg", "jpeg", "png", "gif"];
    const file = event.target?.files[0];
    const fileType = file?.name.split(".")[file?.name.split(".").length - 1];
    const fileSize = file?.size;

    updateData.value.team[id].fileSizeStop = fileSize > 1024 * 1024 * 10;
    updateData.value.team[id].fileTypeStop = !fileLimit.includes(
      file?.name.split(".")[file?.name.split(".").length - 1]
    );

    if (
      fileLimit.includes(
        file?.name.split(".")[file?.name.split(".").length - 1]
      ) &&
      fileSize < 1024 * 1024 * 10
    ) {
      files.value[id].fileString = await getBase64(file);
      files.value[id].fileName = file?.name;
      files.value[id].dealerContractFileId = null;
      updateData.value.team[id].isImg = isImgJudge.includes(
        file?.name.split(".")[file?.name.split(".").length - 1]
      );
      updateData.value.team[id].isPdf =
        file?.name.split(".")[file?.name.split(".").length - 1] === "pdf";
      updateData.value.team[id].fileUrl = window.URL.createObjectURL(file);
      event.target.value = "";
      updateData.value.team[id].fileDis = false;
    }
  },
  removeData: (id) => {
    if (id === 0) {
      files.value[0] = {
        fileName: "",
        fileString: "",
      };

      updateData.value.team[0] = {
        fileTypeStop: false,
        fileSizeStop: false,
        isImg: false,
        isPdf: false,
        fileUrl: "",
      };
    } else {
      updateData.value.team.splice(id, 1);
      files.value.splice(id, 1);
    }
  },
  addFilesArea: () => {
    files.value.push({
      fileName: "",
      fileString: "",
    });
    updateData.value.team.push({
      fileTypeStop: false,
      fileSizeStop: false,
      isImg: false,
      isPdf: false,
      fileUrl: "",
    });
  },
  showImgEvent: (url) => {
    const iframe = window.open();
    iframe.document.open();
    iframe.document.write(
      `<iframe src="${url}" width="100%" height="100%" style="border:none;"></iframe>`
    );
    iframe.document.close();
  },
});

const goalsEvent = ref({
  addEvent: (targetId) => {
    contract.value.push({
      contractStartDate: "",
      contractEndDate: "",
      isMain: true,
      dealerContractGoalDetails: [],
      goals: null,
      companyProductId: contract.value[0].companyProductId,
      sort: contract.value.length,
    });
    subContract.value.push([
      {
        contractStartDate: "",
        contractEndDate: "",
        isMain: false,
        dealerContractGoalDetails: [],
        goals: null,
        companyProductId: null,
        sort: contract.value.length - 1,
      },
    ]);
  },
  removeEvent: (id) => {
    contract.value.splice(id, 1);
    subContract.value.splice(id, 1);
  },
});

const productGoalsEvent = ref({
  addEvent: (targetId) => {
    subContract.value[targetId].push({
      contractStartDate: "",
      contractEndDate: "",
      isMain: false,
      dealerContractGoalDetails: [],
      goals: null,
      companyProductId: null,
      sort: targetId,
    });
  },
  removeEvent: (id, targetId) => {
    subContract.value[targetId].splice(id, 1);
  },
});
</script>

<template>
  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>
    <LightBox
      :lightBoxSwitch="successLightBoxSwitch"
      :small="true"
      class="clock_jump"
    >
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/check-mark.svg" />
        <p>編輯成功，重新登入後資料即可生效</p>
      </div>
      <div class="btn_box jcc">
        <router-link
          :to="{ name: 'CompanyList' }"
          class="btn deep l_size long_size"
          @click="successLightBoxSwitch = false"
        >
          返回列表
        </router-link>
      </div>
    </LightBox>
    <LightBox :lightBoxSwitch="remindLightBoxSwitch" :small="true">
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
    </LightBox>
    <Form
      id="companyForm"
      name="companyForm"
      @submit="onSubmit"
      @invalid-submit="onInvalidSubmit"
      :validation-schema="schema"
      v-slot="{ errors }"
    >
      <div class="content_main">
        <div class="label_form">
          <div
            class="text_box has_icon date"
            :class="{ type_red: errors.contractStartDate }"
          >
            <label class="text_main">
              <Field
                type="date"
                v-slot="{ field }"
                name="contractStartDate"
                v-model="store.putDealerContractParam.contractStartDate"
              >
                <Datepicker
                  class="date_picker_fit"
                  :class="{
                    haveVal: store.putDealerContractParam.contractStartDate,
                  }"
                  week-start="0"
                  locale="zh-TW"
                  hideOffsetDates
                  autoApply
                  showNowButton
                  nowButtonLabel="TODAY"
                  :max-date="
                    store.putDealerContractParam.contractEndDate
                      ? new Date(store.putDealerContractParam.contractEndDate)
                      : null
                  "
                  :clearable="true"
                  :enableTimePicker="false"
                  :format="format"
                  v-model="store.putDealerContractParam.contractStartDate"
                  v-bind="field"
                >
                  <template #input-icon>
                    <UseSvg name="date"></UseSvg>
                  </template>
                </Datepicker>
              </Field>
              <b
                class="title"
                :class="{
                  focus: store.putDealerContractParam.contractStartDate,
                }"
                >*合約起日</b
              >
            </label>
            <span class="remind_text" v-show="errors.contractStartDate">
              {{ errors.contractStartDate }}
            </span>
          </div>
          <div
            class="text_box has_icon date"
            :class="{ type_red: errors.contractEndDate }"
          >
            <label class="text_main">
              <Field
                type="date"
                v-slot="{ field }"
                name="contractEndDate"
                v-model="store.putDealerContractParam.contractEndDate"
              >
                <Datepicker
                  class="date_picker_fit"
                  :class="{
                    haveVal: store.putDealerContractParam.contractEndDate,
                  }"
                  week-start="0"
                  locale="zh-TW"
                  hideOffsetDates
                  autoApply
                  showNowButton
                  nowButtonLabel="TODAY"
                  :min-date="
                    store.putDealerContractParam.contractStartDate
                      ? new Date(store.putDealerContractParam.contractStartDate)
                      : null
                  "
                  :clearable="true"
                  :enableTimePicker="false"
                  :format="format"
                  v-model="store.putDealerContractParam.contractEndDate"
                  v-bind="field"
                >
                  <template #input-icon>
                    <UseSvg name="date"></UseSvg>
                  </template>
                </Datepicker>
              </Field>
              <b
                class="title"
                :class="{ focus: store.putDealerContractParam.contractEndDate }"
                >*合約迄日</b
              >
            </label>
            <span class="remind_text" v-show="errors.contractEndDate">
              {{ errors.contractEndDate }}
            </span>
          </div>
          <div class="select_box" :class="{ type_red: errors.employeeId }">
            <label class="select_main">
              <Field
                required
                name="employeeId"
                as="select"
                v-model="store.putDealerContractParam.employeeId"
              >
                <option value="" selected disabled>請選擇</option>
                <template
                  v-for="(data, id) in storeDropdowns.resultDealerEmployees
                    ?.infos"
                  :key="id"
                >
                  <option :value="data.value">{{ data.text }}</option>
                </template>
              </Field>
              <b class="title">*負責業務</b>
              <UseSvg name="arrow_b"></UseSvg>
            </label>
            <span v-show="errors.employeeId" class="remind_text">
              {{ errors.employeeId }}
            </span>
          </div>
          <template v-for="(item, id) in updateData.team">
            <div class="box full">
              <div class="file_area">
                <div class="file_out">
                  <div
                    class="file_box"
                    :class="{
                      warnStyle:
                        item.fileTypeStop || item.fileSizeStop || item.fileDis,
                    }"
                  >
                    <div class="file_main">
                      <p class="name">
                        附檔
                        <b @click="updateData.removeData(id)"
                          ><UseSvg name="close"></UseSvg>
                        </b>
                      </p>
                      <div>
                        <label>
                          <input
                            name="file"
                            type="file"
                            accept=".jpg,.jpeg,.png,.gif,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.ppsx,.pdf,.txt,.pst,.scv,.xml"
                            @change="updateData.updateEvent($event, id)"
                          />
                          <template v-if="!files[id].fileString"
                            >請選擇檔案</template
                          >
                          <template v-if="item.isImg">
                            <a
                              @click="
                                updateData.showImgEvent(files[id].fileString)
                              "
                              href="javascript:;"
                              target="_blank"
                              class="useImg"
                              v-if="files[id].fileString"
                            >
                              <img :src="files[id].fileString" />
                            </a>
                          </template>
                          <template v-if="item.isPdf">
                            <a
                              :href="item.fileUrl"
                              target="_blank"
                              class="usePdf"
                              v-if="files[id].fileString && !item.isImg"
                            >
                              <img src="@/assets/img/icon/ic_pdf.svg" />
                              {{ files[id].fileName }}
                            </a>
                          </template>
                          <template v-else>
                            <a
                              :href="item.fileUrl"
                              target="_blank"
                              class="usePdf"
                              download
                              v-if="files[id].fileString && !item.isImg"
                            >
                              <img src="@/assets/img/icon/ic_pdf.svg" />
                              {{ files[id].fileName }}
                            </a>
                          </template>
                        </label>
                      </div>
                    </div>
                  </div>
                  <p class="warnText">
                    <template v-if="item.fileTypeStop"
                      >檔案格式只接受.jpg .jpeg .png .gif doc docx .xls .xlsx
                      .ppt .pptx .ppsx .pdf .txt .pst .scv .xml</template
                    >
                    <template v-if="item.fileSizeStop">檔案需小於 3MB</template>
                    <template v-if="item.fileDis">請上傳檔案</template>
                  </p>
                  <p class="remindText">
                    檔案大小限制 3MB。<br />僅可上傳jpg, jpeg, png, gif,doc,
                    docx, xls, xlsx, ppt, pptx, ppsx, pdf, txt, pst, scv, xml。
                  </p>
                </div>
              </div>
            </div>
          </template>
          <a
            href="javascript:;"
            class="c_main linkuse w_100"
            @click="updateData.addFilesArea"
            >+ 新增附檔欄位</a
          >
        </div>
      </div>

      <p class="out_title">年度目標</p>
      <div class="content_main">
        <template v-for="(data, id) in contract" :key="id">
          <div class="mb_1rem w_100">
            <a
              href="javascript:;"
              class="c_red linkuse"
              @click="goalsEvent.removeEvent(id)"
              v-if="id !== 0"
              >- 刪除年度目標</a
            >
          </div>

          <div class="label_form">
            <p class="formInTitle">主約</p>
            <div class="text_box has_icon date">
              <label class="text_main">
                <Datepicker
                  class="date_picker_fit"
                  :class="{
                    haveVal: data.contractStartDate,
                  }"
                  week-start="0"
                  locale="zh-TW"
                  hideOffsetDates
                  autoApply
                  showNowButton
                  nowButtonLabel="TODAY"
                  :max-date="
                    data.contractEndDate ? new Date(data.contractEndDate) : null
                  "
                  :clearable="true"
                  :enableTimePicker="false"
                  :format="format"
                  v-model="data.contractStartDate"
                >
                  <template #input-icon>
                    <UseSvg name="date"></UseSvg>
                  </template>
                </Datepicker>
                <b
                  class="title"
                  :class="{
                    focus: data.contractStartDate,
                  }"
                  >*年度起日</b
                >
              </label>
            </div>
            <div class="text_box has_icon date">
              <label class="text_main">
                <Datepicker
                  class="date_picker_fit"
                  :class="{
                    haveVal: data.contractEndDate,
                  }"
                  week-start="0"
                  locale="zh-TW"
                  hideOffsetDates
                  autoApply
                  showNowButton
                  nowButtonLabel="TODAY"
                  :min-date="
                    data.contractStartDate
                      ? new Date(data.contractStartDate)
                      : null
                  "
                  :clearable="true"
                  :enableTimePicker="false"
                  :format="format"
                  v-model="data.contractEndDate"
                >
                  <template #input-icon>
                    <UseSvg name="date"></UseSvg>
                  </template>
                </Datepicker>
                <b class="title" :class="{ focus: data.contractEndDate }"
                  >*年度迄日</b
                >
              </label>
            </div>

            <div class="third">
              <div class="select_box">
                <div class="select_main">
                  <select
                    required
                    v-model="data.companyProductId"
                    @change="getTypes(data.companyProductId)"
                  >
                    <option value="" selected disabled>請選擇</option>
                    <template
                      v-for="(proData, proId) in storeDropdowns
                        .resultCompanyProducts?.infos"
                      :key="proId"
                    >
                      <option :value="proData.value">
                        {{ proData.text }}
                      </option>
                    </template>
                  </select>
                  <b class="title">*產品名稱</b>
                  <UseSvg name="arrow_b" />
                </div>
              </div>

              <div class="check_box wrap">
                <template
                  v-for="(typeData, typeId) in storeDropdowns.productMap.get(
                    data.companyProductId
                  )"
                  :key="typeId"
                >
                  <label class="check_main">
                    <input
                      type="checkbox"
                      v-model="data.dealerContractGoalDetails"
                      :value="typeData?.value"
                    />
                    <b></b>
                    <span>{{ typeData?.text }}</span>
                  </label>
                </template>
              </div>

              <div class="text_box full">
                <label class="text_main">
                  <input required type="number" v-model="data.goals" />
                  <b class="title">*年度目標數</b>
                </label>
              </div>
            </div>

            <template v-for="(subData, subId) in subContract[id]" :key="subId">
              <p class="formInTitle" v-if="subId === 0">副約</p>
              <div class="fullup tr" v-if="subId !== 0">
                <a
                  href="javascript:;"
                  class="c_red linkuse"
                  @click="productGoalsEvent.removeEvent(subId, id)"
                  ><UseSvg name="delete"></UseSvg
                ></a>
              </div>
              <div class="third">
                <div class="select_box">
                  <div class="select_main">
                    <select
                      required
                      v-model="subData.companyProductId"
                      @change="getTypes(subData.companyProductId)"
                    >
                      <option value="" selected disabled>請選擇</option>
                      <template
                        v-for="(subProData, subProId) in storeDropdowns
                          .resultCompanyProducts?.infos"
                        :key="subProId"
                      >
                        <option :value="subProData.value">
                          {{ subProData.text }}
                        </option>
                      </template>
                    </select>
                    <b class="title">*產品名稱</b>
                    <UseSvg name="arrow_b" />
                  </div>
                </div>

                <div class="check_box wrap">
                  <template
                    v-for="(
                      subTypeData, subTypeId
                    ) in storeDropdowns.productMap.get(
                      subData.companyProductId
                    )"
                    :key="subTypeId"
                  >
                    <label class="check_main">
                      <input
                        type="checkbox"
                        v-model="
                          subContract[id][subId].dealerContractGoalDetails
                        "
                        :value="subTypeData?.value"
                      />
                      <b></b>
                      <span>{{ subTypeData?.text }}</span>
                    </label>
                  </template>
                </div>

                <div class="text_box full">
                  <label class="text_main">
                    <input
                      required
                      type="number"
                      v-model="subContract[id][subId].goals"
                    />
                    <b class="title">*年度目標數</b>
                  </label>
                </div>
              </div>
            </template>
          </div>
          <div class="mt_1rem w_100 tr">
            <a
              href="javascript:;"
              class="c_main linkuse"
              @click="productGoalsEvent.addEvent(id)"
              >+ 新增產品目標</a
            >
          </div>

          <p class="moses_line"></p>
        </template>

        <a
          href="javascript:;"
          class="c_main linkuse w_100"
          @click="goalsEvent.addEvent(id)"
          >+ 新增年度目標</a
        >
        <p class="mt_1rem">總目標數(主約)：{{ goalsCount }}(自動加總)</p>
      </div>
    </Form>
    <div class="btn_box jcc three">
      <button
        type="submit"
        class="btn yellow img_w16 l_size"
        form="companyForm"
      >
        <img src="@/assets/img/icon/save.svg" />
        存檔
      </button>
      <button class="btn gray l_size" @click="render">
        <img src="@/assets/img/icon/restore.svg" />
        重設
      </button>
      <a href="javascript:;" class="btn gray l_size" @click="$router.go(-1)">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </a>
    </div>
  </div>
</template>
