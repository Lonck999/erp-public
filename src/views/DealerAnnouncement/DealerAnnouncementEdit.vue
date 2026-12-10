<script setup>
import { useRoute, useRouter } from "vue-router";
import UserInformation from "@/components/UserInformation.vue";
import UseSvg from "@/components/ShowSvg.vue";
import { useStoreDealerAnnouncement } from "@/store/dealerAnnouncement";
import { ref, onMounted, onUnmounted } from "vue";
import { computed } from "@vue/reactivity";
import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import LightBox from "@/components/LightBox.vue";
import { format, getBase64 } from "@/assets/js/common.js";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import { QuillEditor, Quill } from "@vueup/vue-quill";
import { container, ImageExtend, QuillWatch } from "quill-image-extend-module";
import { ImageDrop } from "quill-image-drop-module";
import "@vueup/vue-quill/dist/vue-quill.snow.css";
Quill.register("modules/ImageExtend", ImageExtend);
Quill.register("modules/imageDrop", ImageDrop);

const props = defineProps({
  title: {
    type: String,
  },
});

const route = useRoute();
const router = useRouter();
const store = useStoreDealerAnnouncement();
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
// vue-quill 參數
const containerKai = [
  ["bold", "italic", "underline", "strike"],
  ["blockquote"],
  [
    {
      list: "ordered",
    },
    {
      list: "bullet",
    },
  ],
  [
    {
      script: "sub",
    },
    {
      script: "super",
    },
  ],
  [
    {
      indent: "-1",
    },
    {
      indent: "+1",
    },
  ],
  [
    {
      header: [1, 2, 3, 4, 5, 6, false],
    },
  ],
  [
    {
      color: [],
    },
    {
      background: [],
    },
  ],
  [
    {
      align: [],
    },
  ],
  ["clean"],
  ["link", "image", "video"],
];
const editorOption = ref({
  modules: {
    ImageExtend: {
      loading: true,
      name: "img",
      size: 3,
      action: "",
      response: (res) => {
        return res.info;
      },
      headers: (xhr) => {},
      start: () => {},
      end: () => {},
      error: () => {},
      change: (xhr, formData) => {},
    },
    history: {
      delay: 1000,
      maxStack: 50,
      userOnly: false,
    },
    imageDrop: true,
    //imageResize: true,
    toolbar: {
      container: containerKai,
      handlers: {
        image: function () {
          QuillWatch.emit(this.quill.id);
        },
        link: function () {
          const target = document.querySelector(
            ".ql_box .ql-container .ql-tooltip"
          );
          target.setAttribute("data-mode", "link");
          target.querySelector("input").setAttribute("placeholder", "");
          target.classList.add("ql-editing");
          target.classList.remove("ql-hidden");
        },
        video: function () {
          const target = document.querySelector(
            ".ql_box .ql-container .ql-tooltip"
          );
          target.setAttribute("data-mode", "video");
          target.querySelector("input").setAttribute("placeholder", "");
          target.classList.add("ql-editing");
          target.classList.remove("ql-hidden");
        },
      },
    },
  },
});

const quill = ref(null);

onUnmounted(() => {
  // 該事件在跳轉時執行
  const whitelist = [
    "DealerAnnouncementList",
    "DealerAnnouncementAdd",
    "DealerAnnouncementEdit",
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

  apiLinks.value = [
    {
      link: "",
      linkName: "",
    },
  ];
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

  store.getSingleDealerAnnouncementParam.dealerAnnouncementId = parseInt(
    route.params.dealerAnnouncementId
  );
  await store.actionGetSingleDealerAnnouncementAsync();

  for (let i in store.resultSingleDealerAnnouncementData.info) {
    if (i === "dealerAnnouncementLinks") {
      store.resultSingleDealerAnnouncementData.info.dealerAnnouncementLinks.forEach(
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
          store.resultSingleDealerAnnouncementData.info.dealerAnnouncementLinks
        )
      );
    }

    if (i === "dealerAnnouncementFiles") {
      const isImgJudge = [".jpg", ".jpeg", ".png", ".gif"];
      store.resultSingleDealerAnnouncementData.info.dealerAnnouncementFiles.forEach(
        (item, id) => {
          if (id === 0) {
            files.value[0] = {
              fileName: item.oriFileName,
              fileString: item.filePath,
              dealerAnnouncementFileId: item?.dealerAnnouncementFileId,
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
              dealerAnnouncementFileId: item?.dealerAnnouncementFileId,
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
          store.resultSingleDealerAnnouncementData.info.dealerAnnouncementFiles
        )
      );
    }

    if (
      i in store.putDealerAnnouncementParam &&
      i !== "dealerAnnouncementFiles"
    ) {
      store.putDealerAnnouncementParam[i] =
        store.resultSingleDealerAnnouncementData.info[i];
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
  store.putDealerAnnouncementParam.companyId = 5;

  if (store.putDealerAnnouncementParam.announcementContent === "") {
    store.resultErrorMessage = "請填寫消息內容";
    document.querySelector("body").classList.remove("loading");
    return (remindLightBoxSwitch.value = true);
  }

  if (
    (store.putDealerAnnouncementParam.videoLink === "" ||
      store.putDealerAnnouncementParam.videoName === "") &&
    (store.putDealerAnnouncementParam.videoLink !== "" ||
      store.putDealerAnnouncementParam.videoName !== "")
  ) {
    store.resultErrorMessage = "請填寫完整連結與連結名稱";
    document.querySelector("body").classList.remove("loading");
    return (remindLightBoxSwitch.value = true);
  }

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
  store.putDealerAnnouncementParam.dealerAnnouncementFiles = [];
  files.value = files.value.filter((item) => item.fileString);
  updateData.value.team = updateData.value.team.filter((item) => item.fileUrl);
  files.value.forEach((item) => {
    store.putDealerAnnouncementParam.dealerAnnouncementFiles.push({
      baseString: item.fileString,
      fileExtension: item.fileName.split(".").at(-1),
      oriFileName: item.fileName.split(".").shift(),
      dealerAnnouncementFileId: item?.dealerAnnouncementFileId,
    });
  });

  // 相關連結
  store.putDealerAnnouncementParam.announcementLinks = [];
  apiLinks.value = apiLinks.value.filter(
    (item) => item.link !== "" && item.linkName !== ""
  );
  apiLinks.value.forEach((item) => {
    store.putDealerAnnouncementParam.announcementLinks.push(item);
  });

  // 篩選被刪除的連結
  const sameLinkId = [];
  store.putDealerAnnouncementParam.deleteAnnouncementLinks = [];
  oriLinks.value.forEach((item) => {
    const res = store.putDealerAnnouncementParam.announcementLinks.find(
      (findItem) =>
        findItem.dealerAnnouncementLinkId === item.dealerAnnouncementLinkId
    );
    if (res) {
      if (res.link !== item.link || res.linkName !== item.linkName) {
        store.putDealerAnnouncementParam.deleteAnnouncementLinks.push(
          item.dealerAnnouncementLinkId
        );
      } else {
        sameLinkId.push(item.dealerAnnouncementLinkId);
      }
    } else {
      store.putDealerAnnouncementParam.deleteAnnouncementLinks.push(
        item.dealerAnnouncementLinkId
      );
    }
  });

  store.putDealerAnnouncementParam.announcementLinks =
    store.putDealerAnnouncementParam.announcementLinks.filter(
      (item) => !sameLinkId.includes(item.dealerAnnouncementLinkId)
    );

  // 篩選被刪除的檔案
  const sameFileId = [];
  store.putDealerAnnouncementParam.deleteDealerAnnouncementFiles = [];
  oriFiles.value.forEach((item) => {
    const res = store.putDealerAnnouncementParam.dealerAnnouncementFiles.find(
      (findItem) =>
        findItem.dealerAnnouncementFileId === item.dealerAnnouncementFileId
    );
    if (res) {
      if (
        res.oriFileName !== item.oriFileName.split(".").shift() ||
        res.baseString !== item.filePath
      ) {
        store.putDealerAnnouncementParam.deleteDealerAnnouncementFiles.push(
          item.dealerAnnouncementFileId
        );
      } else {
        sameFileId.push(item.dealerAnnouncementFileId);
      }
    } else {
      store.putDealerAnnouncementParam.deleteDealerAnnouncementFiles.push(
        item.dealerAnnouncementFileId
      );
    }
  });

  store.putDealerAnnouncementParam.dealerAnnouncementFiles =
    store.putDealerAnnouncementParam.dealerAnnouncementFiles.filter(
      (item) => !sameFileId.includes(item.dealerAnnouncementFileId)
    );

  await store.actionPutDealerAnnouncementAsync();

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
    a: Yup.string().required("此為必填欄位"),
    d: Yup.mixed().test("time_required", "此為必填欄位", (value) => value),
    isTop: Yup.mixed().required("此為必填欄位"),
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
          <div class="text_box fullup" :class="{ type_red: errors.a }">
            <label class="text_main">
              <Field
                name="a"
                type="text"
                required=""
                v-model="store.putDealerAnnouncementParam.announcementTitle"
              />
              <b class="title">*標題</b>
            </label>
            <span v-show="errors.a" class="remind_text">
              {{ errors.a }}
            </span>
          </div>
          <div class="text_box">
            <label class="text_main">
              <input
                type="text"
                required
                v-model="store.putDealerAnnouncementParam.videoLink"
              />
              <b class="title">影片連結</b>
            </label>
          </div>
          <div class="text_box">
            <label class="text_main">
              <input
                type="text"
                required
                v-model="store.putDealerAnnouncementParam.videoName"
              />
              <b class="title">影片名稱</b>
            </label>
          </div>
          <div class="text_box has_icon date" :class="{ type_red: errors.d }">
            <label class="text_main">
              <Field
                type="date"
                v-slot="{ field }"
                name="d"
                v-model="store.putDealerAnnouncementParam.startDate"
              >
                <Datepicker
                  class="date_picker_fit"
                  :class="{
                    haveVal: store.putDealerAnnouncementParam.startDate,
                  }"
                  week-start="0"
                  locale="zh-TW"
                  hideOffsetDates
                  autoApply
                  showNowButton
                  nowButtonLabel="TODAY"
                  :max-date="store.putDealerAnnouncementParam.endDate"
                  :clearable="true"
                  :enableTimePicker="false"
                  :format="format"
                  v-model="store.putDealerAnnouncementParam.startDate"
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
                  focus: store.putDealerAnnouncementParam.startDate,
                }"
                >*上線日期</b
              >
            </label>
            <span class="remind_text" v-show="errors.d">
              {{ errors.d }}
            </span>
          </div>
          <div class="text_box has_icon date">
            <label class="text_main">
              <Datepicker
                class="date_picker_fit"
                :class="{
                  haveVal: store.putDealerAnnouncementParam.endDate,
                }"
                week-start="0"
                locale="zh-TW"
                hideOffsetDates
                autoApply
                showNowButton
                nowButtonLabel="TODAY"
                :min-date="store.putDealerAnnouncementParam.startDate"
                :clearable="true"
                :enableTimePicker="false"
                :format="format"
                v-model="store.putDealerAnnouncementParam.endDate"
              >
                <template #input-icon>
                  <UseSvg name="date"></UseSvg>
                </template>
              </Datepicker>
              <b
                class="title"
                :class="{
                  focus: store.putDealerAnnouncementParam.endDate,
                }"
                >下線日期</b
              >
            </label>
          </div>
          <div class="radio_box" :class="{ type_red: errors.isTop }">
            <b class="title">*置頂</b>
            <div class="radio_main">
              <label>
                <Field
                  type="radio"
                  :value="true"
                  name="isTop"
                  required
                  v-model="store.putDealerAnnouncementParam.isTop"
                />
                <b></b>
                是
              </label>
              <label>
                <Field
                  type="radio"
                  :value="false"
                  name="isTop"
                  required
                  v-model="store.putDealerAnnouncementParam.isTop"
                />
                <b></b>
                否
              </label>
              <span v-show="errors.isTop" class="remind_text">
                {{ errors.isTop }}
              </span>
            </div>
          </div>
          <div class="ql_box fullup announcement">
            <quill-editor
              ref="quill"
              v-model:content="
                store.putDealerAnnouncementParam.announcementContent
              "
              contentType="html"
              style="height: 200px"
              :options="editorOption"
            />
          </div>
        </div>
      </div>
    </Form>

    <p class="out_title">相關連結</p>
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

    <p class="out_title">相關附件</p>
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

<style src="@/assets/scss/vue-quill.snow.css"></style>