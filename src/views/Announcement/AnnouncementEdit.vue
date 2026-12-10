<template>
  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>
    <LightBox :lightBoxSwitch="lightBoxSwitch" :small="true">
      <div class="light_remind_text">
        <div class="remind_img">
          <img src="@/assets/img/clock/error.svg" class="bg" />
          <img src="@/assets/img/clock/error_in.svg" class="mark" />
        </div>
        是否要刪除資料?<br />
        請注意，檔案刪除後無法被重置
      </div>
      <div class="btn_box jcc">
        <button class="btn yellow l_size" @click="updateData.delEvent()">
          是
        </button>
        <button class="btn gray l_size" @click="lightBoxSwitch = false">
          否
        </button>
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
      id="announcementForm"
      name="announcementForm"
      @submit="onSubmit"
      @invalid-submit="onInvalidSubmit"
      :validation-schema="schema"
      v-slot="{ errors }"
    >
      <div class="content_main mt_0">
        <div class="label_form">
          <div
            class="text_box fullup"
            :class="{ type_red: errors.companyCode }"
          >
            <label class="text_main">
              <Field
                name="companyCode"
                type="text"
                required
                v-model="store.putAnnouncementParam.announcementTitle"
              />
              <b class="title">*公告標題</b>
            </label>
            <span v-show="errors.companyCode" class="remind_text">
              {{ errors.companyCode }}
            </span>
          </div>
          <div class="text_box date" :class="{ type_red: errors.startDate }">
            <label class="text_main has_date">
              <Field type="date" v-slot="{ field }" name="startDate">
                <Datepicker
                  autoApply
                  class="date_picker_fit"
                  hideOffsetDates
                  week-start="0"
                  locale="zh-TW"
                  showNowButton
                  nowButtonLabel="TODAY"
                  v-model="searchItem.startDate"
                  :class="{ haveVal: searchItem.startDate }"
                  :enableTimePicker="false"
                  :format="format"
                  v-bind="field"
                >
                  <template #input-icon>
                    <ShowSvg name="date2" />
                  </template>
                </Datepicker>
              </Field>
              <b class="title" :class="{ focus: searchItem.startDate }"
                >*公告日期</b
              >
            </label>
            <span v-show="errors.startDate" class="remind_text">{{
              errors.startDate
            }}</span>
          </div>
          <div class="text_box date">
            <label class="text_main has_date">
              <Datepicker
                autoApply
                class="date_picker_fit"
                hideOffsetDates
                week-start="0"
                locale="zh-TW"
                showNowButton
                nowButtonLabel="TODAY"
                v-model="searchItem.endDate"
                :class="{ haveVal: searchItem.endDate }"
                :enableTimePicker="false"
                :format="format"
              >
                <template #input-icon>
                  <ShowSvg name="date2" />
                </template>
              </Datepicker>
              <b class="title" :class="{ focus: searchItem.endDate }"
                >下架日期</b
              >
            </label>
          </div>
          <div class="select_box" :class="{ type_red: errors.department }">
            <label class="select_main">
              <Field
                required=""
                name="department"
                as="select"
                v-model="store.putAnnouncementParam.departmentId"
              >
                <option :value="null" disabled>請選擇</option>
                <template v-for="item in departmentSelects" :key="item.value">
                  <option :value="item.value">{{ item.text }}</option>
                </template>
              </Field>
              <b class="title">*公告者</b>
              <ShowSvg name="arrow_b" />
            </label>
            <span v-show="errors.department" class="remind_text">
              {{ errors.department }}
            </span>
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
                  v-model="store.putAnnouncementParam.isTop"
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
                  v-model="store.putAnnouncementParam.isTop"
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
              v-model:content="announcementContent"
              contentType="html"
              style="height: 200px"
              :options="editorOption"
            />
          </div>
          <template v-for="(item, id) in updateData.team">
            <div class="box full">
              <div class="file_area">
                <div class="file_out">
                  <div
                    class="file_box"
                    :class="{
                      warnStyle: item.fileTypeStop || item.fileSizeStop,
                    }"
                  >
                    <div class="file_main">
                      <p class="name">
                        附檔
                        <b @click="updateData.removeData(id)"
                          ><ShowSvg name="close"></ShowSvg>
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
                          <template
                            v-if="
                              !store.putAnnouncementParam.announcementFiles[id]
                                ?.fileString &&
                              !store.putAnnouncementParam.announcementFiles[id]
                                ?.filePath
                            "
                            >請選擇檔案</template
                          >
                          <template v-if="item.isImg">
                            <a
                              @click="
                                updateData.showImgEvent(
                                  store.putAnnouncementParam.announcementFiles[
                                    id
                                  ].fileString
                                )
                              "
                              href="javascript:;"
                              target="_blank"
                              class="useImg"
                              v-if="
                                store.putAnnouncementParam.announcementFiles[id]
                                  ?.fileString && item.isNewFile
                              "
                            >
                              <img
                                :src="
                                  store.putAnnouncementParam.announcementFiles[
                                    id
                                  ]?.fileString
                                "
                              />
                            </a>
                            <a
                              @click="
                                updateData.showImgEvent(
                                  store.putAnnouncementParam.announcementFiles[
                                    id
                                  ]?.filePath
                                )
                              "
                              href="javascript:;"
                              target="_blank"
                              class="useImg"
                              v-if="
                                store.putAnnouncementParam.announcementFiles[id]
                                  ?.filePath && !item.isNewFile
                              "
                            >
                              <img
                                :src="
                                  store.putAnnouncementParam.announcementFiles[
                                    id
                                  ]?.filePath
                                "
                              />
                            </a>
                          </template>
                          <template v-else-if="item.isTxt">
                            <a
                              :href="item.fileUrl"
                              target="_blank"
                              class="usePdf"
                              v-if="
                                store.putAnnouncementParam.announcementFiles[id]
                                  ?.fileString &&
                                !item.isImg &&
                                item.isNewFile
                              "
                            >
                              <img src="@/assets/img/icon/ic_pdf.svg" />
                              {{
                                store.putAnnouncementParam.announcementFiles[id]
                                  ?.fileName
                              }}
                            </a>
                            <a
                              href="javascript:;"
                              @click="updateData.showTxtEvent(store.putAnnouncementParam.announcementFiles[id]
                                  .filePath,store.putAnnouncementParam.announcementFiles[id]
                                  ?.fileName)"
                              class="usePdf"
                              v-if="
                                store.putAnnouncementParam.announcementFiles[id]
                                  ?.filePath &&
                                !item.isImg &&
                                !item.isNewFile
                              "
                            >
                              <img src="@/assets/img/icon/ic_pdf.svg" />
                              {{
                                store.putAnnouncementParam.announcementFiles[id]
                                  ?.fileName
                              }}
                            </a>
                          </template>
                          <template v-else-if="item.isPdf">
                            <a
                              :href="item.fileUrl"
                              target="_blank"
                              class="usePdf"
                              v-if="
                                store.putAnnouncementParam.announcementFiles[id]
                                  ?.fileString &&
                                !item.isImg &&
                                item.isNewFile
                              "
                            >
                              <img src="@/assets/img/icon/ic_pdf.svg" />
                              {{
                                store.putAnnouncementParam.announcementFiles[id]
                                  ?.fileName
                              }}
                            </a>
                            <a
                              :href="
                                store.putAnnouncementParam.announcementFiles[id]
                                  ?.filePath
                              "
                              target="_blank"
                              class="usePdf"
                              v-if="
                                store.putAnnouncementParam.announcementFiles[id]
                                  ?.filePath &&
                                !item.isImg &&
                                !item.isNewFile
                              "
                            >
                              <img src="@/assets/img/icon/ic_pdf.svg" />
                              {{
                                store.putAnnouncementParam.announcementFiles[id]
                                  ?.fileName
                              }}
                            </a>
                          </template>
                          <template v-else>
                            <a
                              :href="item.fileUrl"
                              target="_blank"
                              class="usePdf"
                              download
                              v-if="
                                store.putAnnouncementParam.announcementFiles[id]
                                  ?.fileString &&
                                !item.isImg &&
                                item.isNewFile
                              "
                            >
                              <img src="@/assets/img/icon/ic_pdf.svg" />
                              {{
                                store.putAnnouncementParam.announcementFiles[id]
                                  ?.fileName
                              }}
                            </a>
                            <a
                              :href="
                                store.putAnnouncementParam.announcementFiles[id]
                                  ?.filePath
                              "
                              target="_blank"
                              class="usePdf"
                              download
                              v-if="
                                store.putAnnouncementParam.announcementFiles[id]
                                  ?.filePath &&
                                !item.isImg &&
                                !item.isNewFile
                              "
                            >
                              <img src="@/assets/img/icon/ic_pdf.svg" />
                              {{
                                store.putAnnouncementParam.announcementFiles[id]
                                  ?.fileName
                              }}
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
            v-if="updateData.team?.length < 5"
            href="javascript:;"
            class="c_main linkuse w_100"
            @click="updateData.addFilesArea"
            >+ 新增附加檔案</a
          >
        </div>
      </div>
    </Form>

    <div class="btn_box jcc three">
      <button
        type="submit"
        class="btn yellow img_w16 l_size"
        form="announcementForm"
      >
        <img src="@/assets/img/icon/save.svg" />
        存檔
      </button>
      <a
        href="javascript:;"
        class="btn gray img_w16 l_size"
        @click="resetEvent"
      >
        <img src="@/assets/img/icon/restore.svg" />
        重設
      </a>
      <router-link :to="{ path: '/Announcement' }" class="btn gray l_size">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed, onUnmounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import ShowSvg from "@/components/ShowSvg.vue";
import LightBox from "@/components/LightBox.vue";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";
import { format, getBase64, getFile } from "@/assets/js/common.js";
import { useStoreAnnouncement } from "@/store/announcement";
import { useStoreDropdowns } from "@/store/dropdowns";
import { QuillEditor, Quill } from "@vueup/vue-quill";
import { container, ImageExtend, QuillWatch } from "quill-image-extend-module";
import { useRoute, useRouter } from "vue-router";
// import ImageResize from "quill-image-resize-module";
import { ImageDrop } from "quill-image-drop-module";
import "@vueup/vue-quill/dist/vue-quill.snow.css";
import { Form, Field } from "vee-validate";
import * as Yup from "yup";
Quill.register("modules/ImageExtend", ImageExtend);
Quill.register("modules/imageDrop", ImageDrop);
// Quill.register("modules/imageResize", ImageResize);

export default {
  props: {
    title: String,
  },
  components: {
    UserInformation,
    ShowSvg,
    LightBox,
    Datepicker,
    QuillEditor,
    Form,
    Field,
  },
  setup() {
    const lightBoxSwitch = ref(false);
    const remindLightBoxSwitch = ref(false);
    const searchItem = ref({
      startDate: "",
      endDate: "",
    });
    const store = useStoreAnnouncement();
    const storeDropdowns = useStoreDropdowns();
    const announcementContent = ref("");
    const departmentSelects = ref([]);
    const quill = ref(null);
    const router = useRouter();
    const route = useRoute();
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
    let erpUserInfo = null;

    onUnmounted(() => {
      // 該事件在跳轉時執行
      const whitelist = [
        "Announcement",
        "AnnouncementAdd",
        "AnnouncementEdit",
        "AnnouncementView",
      ];
      // 設置白名單，訪問以下的名稱就可以保留搜尋條件
      if (
        whitelist.indexOf(
          router.options.history.state.current.split("/")[1]
        ) === -1
      ) {
        sessionStorage.removeItem("storeData");
        // 跳轉到非白名單的頁面，移除儲存的搜尋條件
      }
    });

    onMounted(async () => {
      erpUserInfo = JSON.parse(localStorage.getItem("erpUserInfo"));
      await init();
    });

    const init = async () => {
      document.querySelector("body").classList.add("loading");
      store.$reset();
      storeDropdowns.$reset();
      updateData.value.team = []
      // 讀取公告資料
      store.getAnnouncementParam.announcementId = parseInt(
        route.params.announcementId
      );
      await store.actionGetAnnouncementAsync();
      for (let i in store.putAnnouncementParam) {
        if (i === "startDate" || i === "endDate") {
          searchItem.value[i] = store.resultAnnouncement.info[i]
            ? format(new Date(store.resultAnnouncement.info[i]))
            : "";
        }
        if (i === "deleteAnnouncementFileId" || i === "announcementFiles")
          break;
        store.putAnnouncementParam[i] = store.resultAnnouncement.info[i];
      }
      announcementContent.value =
        store.resultAnnouncement.info.announcementContent;
      // 讀取部門下拉選單
      storeDropdowns.dropdownDepartmentParam.companyId = erpUserInfo.companyId;
      await storeDropdowns.actionGetDropdownDepartmentAsync();
      departmentSelects.value = storeDropdowns.resultDropdownDepartment.infos;
      // 讀取公告檔案資料
      if(store.resultAnnouncement.info.files?.length > 0){
        store.resultAnnouncement.info.files.forEach((item) => {
        store.putAnnouncementParam.announcementFiles.push(item);
        updateData.value.team.push({
          fileTypeStop: false,
          fileSizeStop: false,
          isImg: updateData.value.isImgJudge.includes(
            item.fileName.split(".")[item.fileName.split(".").length - 1]
          ),
          isTxt:
            item.fileName.split(".")[item.fileName.split(".").length - 1] ===
            "txt",
          isPdf:
            item.fileName.split(".")[item.fileName.split(".").length - 1] ===
            "pdf",
          fileUrl: item.filePath,
          isNewFile: false,
        });
      });
      }
      document.querySelector("body").classList.remove("loading");
    };

    const resetEvent = async () => {
      await init();
    };

    const updateData = ref({
      team: [],
      eventTarget: null,
      isImgJudge: ["jpg", "jpeg", "png", "gif"],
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

        const file = event.target?.files[0];
        const fileType =
          file?.name.split(".")[file?.name.split(".").length - 1];
        const fileSize = file?.size;

        updateData.value.team[id].fileSizeStop = fileSize > 1024 * 1024 * 3;
        updateData.value.team[id].fileTypeStop = !fileLimit.includes(
          file?.name.split(".")[file?.name.split(".").length - 1]
        );
        // updateData.value.team[id].fileDis = false;

        if (
          fileLimit.includes(
            file?.name.split(".")[file?.name.split(".").length - 1]
          ) &&
          fileSize < 1024 * 1024 * 3
        ) {
          store.putAnnouncementParam.announcementFiles[id].fileString =
            await getBase64(file);
          store.putAnnouncementParam.announcementFiles[id].fileName =
            file?.name;
          updateData.value.team[id].isImg =
            updateData.value.isImgJudge.includes(
              file?.name.split(".")[file?.name.split(".").length - 1]
            );
          updateData.value.team[id].isPdf =
            file?.name.split(".")[file?.name.split(".").length - 1] === "pdf";
          updateData.value.team[id].fileUrl = window.URL.createObjectURL(file);
          event.target.value = "";
        }
      },
      removeData: (id) => {
        if(store.putAnnouncementParam.announcementFiles[id].annoucementFileId){
          store.putAnnouncementParam.deleteAnnouncementFileId.push(store.putAnnouncementParam.announcementFiles[id].annoucementFileId)
        }
        updateData.value.team.splice(id, 1);
        store.putAnnouncementParam.announcementFiles.splice(id, 1);
      },
      addFilesArea: () => {
        store.putAnnouncementParam.announcementFiles.push({
          fileName: "",
          fileString: "",
        });
        updateData.value.team.push({
          fileTypeStop: false,
          fileSizeStop: false,
          isImg: false,
          isPdf: false,
          fileUrl: "",
          isNewFile: true,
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
      showTxtEvent: (url,name) => {
        fetch(url)
          .then((response) => response.blob())
          .then((blob) => {
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = name;
            link.click();
          })
      },
    });

    // vue-quill 參數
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
              const target = document.querySelector(".ql_box .ql-container .ql-tooltip")
              target.setAttribute("data-mode","link")
              target.querySelector("input").setAttribute("placeholder","")
              target.classList.add("ql-editing")
              target.classList.remove("ql-hidden")
            },
            video: function(){
              const target = document.querySelector(".ql_box .ql-container .ql-tooltip")
              target.setAttribute("data-mode","video")
              target.querySelector("input").setAttribute("placeholder","")
              target.classList.add("ql-editing")
              target.classList.remove("ql-hidden")
            }
          },
        },
      },
    });

    const onSubmit = async (values) => {
      store.putAnnouncementParam.startDate = searchItem.value.startDate
        ? format(new Date(searchItem.value.startDate))
        : "";
      store.putAnnouncementParam.endDate = searchItem.value.endDate
        ? format(new Date(searchItem.value.endDate))
        : "";
      store.putAnnouncementParam.announcementContent =
        announcementContent.value;

      let check = store.putAnnouncementParam.announcementContent;
      if (
        store.putAnnouncementParam.announcementContent === "" ||
        store.putAnnouncementParam.announcementContent === "<p><br></p>"
      ) {
        // 檢測編輯器有無內容
        remindLightBoxSwitch.value = true;
        store.resultErrorMessage = "請輸入公告內容";
      } else if (check.toLocaleLowerCase().includes("&lt;script")) {
        // 檢測是否有輸入程式碼
        remindLightBoxSwitch.value = true;
        store.resultErrorMessage = "發現違規內容，請重新輸入";
      } else {
        document.querySelector("body").classList.add("loading");

        updateData.value.team = updateData.value.team.filter((item,id)=> item.fileUrl)
        store.putAnnouncementParamReal = JSON.parse(JSON.stringify(store.putAnnouncementParam))
        store.putAnnouncementParamReal.announcementFiles = 
        store.putAnnouncementParam.announcementFiles.filter((item,id)=> item.fileString)
        await store.actionPutAnnouncementAsync();
        if (store.resultErrorMessage !== "") {
          return (remindLightBoxSwitch.value = true);
        }
        document.querySelector("body").classList.remove("loading");
        router.go(-1);
      }
    };

    const schema = computed(() => {
      return Yup.object().shape({
        companyCode: Yup.string().required("此為必填欄位"),
        startDate: Yup.mixed().test(
          "",
          "此為必填欄位",
          (value) => searchItem.value.startDate
        ),
        department: Yup.mixed().required("此為必填欄位"),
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

    return {
      lightBoxSwitch,
      remindLightBoxSwitch,
      searchItem,
      announcementContent,
      schema,
      departmentSelects,
      store,
      quill,
      editorOption,
      updateData,
      onSubmit,
      onInvalidSubmit,
      format,
      resetEvent,
    };
  },
};
</script>

<style src="@/assets/scss/vue-quill.snow.css"></style>
