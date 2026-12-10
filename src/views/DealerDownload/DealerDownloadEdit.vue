<script setup>
import { useRoute, useRouter } from "vue-router";
import UserInformation from "@/components/UserInformation.vue";
import UseSvg from "@/components/ShowSvg.vue";
import { useStoreDealerDownload } from "@/store/dealerDownload";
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
const store = useStoreDealerDownload();
const storeDropdowns = useStoreDropdowns();
const remindLightBoxSwitch = ref(false);
const apiLinks = ref([
  {
    link: "",
    linkName: "",
  },
]);
const files = ref([
  {
    fileName: "",
    fileString: "",
  },
]);
const oriFiles = ref([]);
const oriLinks = ref([]);

onUnmounted(() => {
  // 該事件在跳轉時執行
  const whitelist = [
    "DealerDownloadList",
    "DealerDownloadAdd",
    "DealerDownloadEdit",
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
  document.querySelector("body").classList.add("loading");
  store.$reset();
  storeDropdowns.$reset();

  files.value = [
    {
      fileName: "",
      fileString: "",
    },
  ];
  updateData.value.team = [
    {
      fileTypeStop: false,
      fileSizeStop: false,
      isImg: false,
      isPdf: false,
      fileUrl: "",
    },
  ];
  apiLinks.value = [
    {
      link: "",
      linkName: "",
    },
  ];

  store.getSingleDealerDownloadParam.dealerDownloadId = parseInt(
    route.params.dealerDownloadId
  );
  store.putDealerDownloadParam.dealerDownloadId = parseInt(
    route.params.dealerDownloadId
  );

  storeDropdowns.dropdownDealerDownloadTypesParam.companyId = 5;
  await Promise.all([
    store.actionGetSingleDealerDownloadAsync(),
    storeDropdowns.actionGetDealerDownloadTypesAsync(),
  ]);

  for (let i in store.resultSingleDealerDownloadData.info) {
    if (i in store.putDealerDownloadParam) {
      if (i === "dealerDownloadFiles") {
        const isImgJudge = [".jpg", ".jpeg", ".png", ".gif"];
        store.resultSingleDealerDownloadData.info.dealerDownloadFiles.forEach(
          (item, id) => {
            if (id === 0) {
              files.value[0] = {
                fileName: item.oriFileName,
                fileString: item.filePath,
                dealerDownloadFileId: item?.dealerDownloadFileId,
              };
              updateData.value.team[0] = {
                fileTypeStop: false,
                fileSizeStop: false,
                isImg: isImgJudge.includes(item.fileExtension),
                isPdf: item.fileExtension === ".pdf",
                fileUrl: item.filePath,
              };
            } else {
              files.value.push({
                fileName: item.oriFileName,
                fileString: item.filePath,
                dealerDownloadFileId: item?.dealerDownloadFileId,
              });
              updateData.value.team.push({
                fileTypeStop: false,
                fileSizeStop: false,
                isImg: isImgJudge.includes(item.fileExtension),
                isPdf: item.fileExtension === ".pdf",
                fileUrl: item.filePath,
              });
            }
          }
        );
        oriFiles.value = JSON.parse(
          JSON.stringify(
            store.resultSingleDealerDownloadData.info.dealerDownloadFiles
          )
        );
      } else if (i === "dealerDownloadLinks") {
        store.resultSingleDealerDownloadData.info.dealerDownloadLinks.forEach(
          (item, id) => {
            if (id === 0) {
              apiLinks.value[0] = item;
            } else {
              apiLinks.value.push(item);
            }
          }
        );
        oriLinks.value = JSON.parse(
          JSON.stringify(
            store.resultSingleDealerDownloadData.info.dealerDownloadLinks
          )
        );
      } else {
        store.putDealerDownloadParam[i] =
          store.resultSingleDealerDownloadData.info[i];
      }
    }
  }
  document.querySelector("body").classList.remove("loading");
};

onMounted(async () => {
  await render();
});

// 送資料
const sendApi = async () => {
  document.querySelector("body").classList.add("loading");
  store.putDealerDownloadParam.companyId = 5;

  for (let i in apiLinks.value) {
    if (
      (apiLinks.value[i].link === "" || apiLinks.value[i].linkName === "") &&
      (apiLinks.value[i].link !== "" || apiLinks.value[i].linkName !== "")
    ) {
      store.resultErrorMessage = "請填寫完整連結與連結名稱";
      document.querySelector("body").classList.remove("loading");
      return (remindLightBoxSwitch.value = true);
    }
  }

  // 相關附件
  store.putDealerDownloadParam.dealerDownloadFiles = [];
  files.value = files.value.filter((item) => item.fileString);
  updateData.value.team = updateData.value.team.filter((item) => item.fileUrl);
  files.value.forEach((item) => {
    store.putDealerDownloadParam.dealerDownloadFiles.push({
      baseString: item.fileString,
      fileExtension: item.fileName.split(".").at(-1),
      oriFileName: item.fileName.split(".").shift(),
      dealerDownloadFileId: item?.dealerDownloadFileId,
    });
  });

  // 相關連結
  store.putDealerDownloadParam.dealerDownloadLinks = [];
  apiLinks.value = apiLinks.value.filter(
    (item) => item.link !== "" && item.linkName !== ""
  );
  apiLinks.value.forEach((item) => {
    store.putDealerDownloadParam.dealerDownloadLinks.push(item);
  });

  // 篩選被刪除的連結
  const sameLinkId = [];
  store.putDealerDownloadParam.deleteDealerDownloadLinks = [];
  oriLinks.value.forEach((item) => {
    const res = store.putDealerDownloadParam.dealerDownloadLinks.find(
      (findItem) => findItem.dealerDownloadLinkId === item.dealerDownloadLinkId
    );
    if (res) {
      if (res.link !== item.link || res.linkName !== item.linkName) {
        store.putDealerDownloadParam.deleteDealerDownloadLinks.push(
          item.dealerDownloadLinkId
        );
      } else {
        sameLinkId.push(item.dealerDownloadLinkId);
      }
    } else {
      store.putDealerDownloadParam.deleteDealerDownloadLinks.push(
        item.dealerDownloadLinkId
      );
    }
  });

  store.putDealerDownloadParam.dealerDownloadLinks =
    store.putDealerDownloadParam.dealerDownloadLinks.filter(
      (item) => !sameLinkId.includes(item.dealerDownloadLinkId)
    );

  // 篩選被刪除的檔案
  const sameFileId = [];
  store.putDealerDownloadParam.deleteDealerDownloadFiles = [];
  oriFiles.value.forEach((item) => {
    const res = store.putDealerDownloadParam.dealerDownloadFiles.find(
      (findItem) => findItem.dealerDownloadFileId === item.dealerDownloadFileId
    );
    if (res) {
      if (
        res.oriFileName !== item.oriFileName.split(".").shift() ||
        res.baseString !== item.filePath
      ) {
        store.putDealerDownloadParam.deleteDealerDownloadFiles.push(
          item.dealerDownloadFileId
        );
      } else {
        sameFileId.push(item.dealerDownloadFileId);
      }
    } else {
      store.putDealerDownloadParam.deleteDealerDownloadFiles.push(
        item.dealerDownloadFileId
      );
    }
  });

  store.putDealerDownloadParam.dealerDownloadFiles =
    store.putDealerDownloadParam.dealerDownloadFiles.filter(
      (item) => !sameFileId.includes(item.dealerDownloadFileId)
    );

  await store.actionPutDealerDownloadAsync();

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
    sendApi();
  }
};

const schema = computed(() => {
  return Yup.object().shape({
    dealerDownloadTitle: Yup.string().required("此為必填欄位"),
    dealerDownloadTypeId: Yup.mixed().test(
      "dealerDownloadTypeId",
      "此為必填欄位",
      (value) => value
    ),
    startDate: Yup.mixed().test("startDate", "此為必填欄位", (value) => value),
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

const linkEvent = (isAdd, id) => {
  if (isAdd) {
    apiLinks.value.push({
      link: "",
      linkName: "",
    });
  } else {
    apiLinks.value.splice(id, 1);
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
</script>

<template>
  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>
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
            class="select_box"
            :class="{ type_red: errors.dealerDownloadTypeId }"
          >
            <label class="select_main">
              <Field
                required
                name="dealerDownloadTypeId"
                as="select"
                v-model="store.putDealerDownloadParam.dealerDownloadTypeId"
              >
                <option value="" disabled>請選擇</option>
                <template
                  v-for="(data, id) in storeDropdowns
                    .resultDropdownDealerDownloadTypes.infos"
                  :key="id"
                >
                  <option :value="data.value">{{ data.text }}</option>
                </template>
              </Field>
              <b class="title">*分類</b>
              <UseSvg name="arrow_b"></UseSvg>
            </label>
            <span v-show="errors.dealerDownloadTypeId" class="remind_text">
              {{ errors.dealerDownloadTypeId }}
            </span>
          </div>
          <div
            class="text_box"
            :class="{ type_red: errors.dealerDownloadTitle }"
          >
            <label class="text_main">
              <Field
                name="dealerDownloadTitle"
                type="text"
                required
                v-model="store.putDealerDownloadParam.dealerDownloadTitle"
              />
              <b class="title">*標題</b>
            </label>
            <span v-show="errors.dealerDownloadTitle" class="remind_text">
              {{ errors.dealerDownloadTitle }}
            </span>
          </div>
          <div
            class="text_box has_icon date"
            :class="{ type_red: errors.startDate }"
          >
            <label class="text_main">
              <Field
                type="date"
                v-slot="{ field }"
                name="startDate"
                v-model="store.putDealerDownloadParam.startDate"
              >
                <Datepicker
                  class="date_picker_fit"
                  :class="{
                    haveVal: store.putDealerDownloadParam.startDate,
                  }"
                  week-start="0"
                  locale="zh-TW"
                  hideOffsetDates
                  autoApply
                  showNowButton
                  nowButtonLabel="TODAY"
                  :max-date="store.putDealerDownloadParam.endDate"
                  :clearable="true"
                  :enableTimePicker="false"
                  :format="format"
                  v-model="store.putDealerDownloadParam.startDate"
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
                  focus: store.putDealerDownloadParam.startDate,
                }"
                >*上線日期</b
              >
            </label>
            <span class="remind_text" v-show="errors.startDate">
              {{ errors.startDate }}
            </span>
          </div>
          <div class="text_box has_icon date">
            <label class="text_main">
              <Datepicker
                class="date_picker_fit"
                :class="{
                  haveVal: store.putDealerDownloadParam.endDate,
                }"
                week-start="0"
                locale="zh-TW"
                hideOffsetDates
                autoApply
                showNowButton
                nowButtonLabel="TODAY"
                :min-date="store.putDealerDownloadParam.startDate"
                :clearable="true"
                :enableTimePicker="false"
                :format="format"
                v-model="store.putDealerDownloadParam.endDate"
              >
                <template #input-icon>
                  <UseSvg name="date"></UseSvg>
                </template>
              </Datepicker>
              <b
                class="title"
                :class="{
                  focus: store.putDealerDownloadParam.endDate,
                }"
                >下線日期</b
              >
            </label>
          </div>
        </div>
      </div>
    </Form>

    <p class="out_title">影片連結</p>
    <div class="content_main">
      <div class="label_form">
        <template v-for="(data, id) in apiLinks" :key="id">
          <div class="text_box fullup right_icon twoInput">
            <label class="text_main">
              <input type="text" required v-model="data.link" />
              <b class="title">連結{{ id + 1 }}</b>
            </label>
            <label class="text_main ml_1rem">
              <input type="text" required v-model="data.linkName" />
              <b class="title">連結{{ id + 1 }}名稱</b>
            </label>
            <a
              href="javascript:;"
              @click="linkEvent(false, id)"
              class="icon"
              v-if="id !== 0"
            >
              <UseSvg name="remove"></UseSvg>
            </a>
          </div>
        </template>
        <a
          href="javascript:;"
          class="c_main linkuse w_100"
          @click="linkEvent(true)"
          >+ 新增連結</a
        >
      </div>
    </div>

    <p class="out_title">附件</p>
    <div class="content_main">
      <div class="label_form">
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
                    >檔案格式只接受.jpg .jpeg .png .gif doc docx .xls .xlsx .ppt
                    .pptx .ppsx .pdf .txt .pst .scv .xml</template
                  >
                  <template v-if="item.fileSizeStop">檔案需小於 3MB</template>
                  <template v-if="item.fileDis">請上傳檔案</template>
                </p>
                <p class="remindText">
                  檔案大小限制 3MB。<br />僅可上傳jpg, jpeg, png, gif,doc, docx,
                  xls, xlsx, ppt, pptx, ppsx, pdf, txt, pst, scv, xml。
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
