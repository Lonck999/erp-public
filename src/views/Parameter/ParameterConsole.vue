<template>
  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>
    <p class="out_title">上傳附件設定</p>
    <div class="content_main">
      <div class="normal_form">
        <div class="title">適用上傳電子表單附件</div>
        <div class="file_area c2">
          <div class="file_out">
            <div class="file_box">
              <Svg name="add_file"></Svg>
              <div
                class="file_main"
                :class="{ has_file: calendarFileName != '請選擇檔案' }"
              >
                <p class="name">行事曆管理</p>
                <div>
                  <label>
                    <input
                      type="file"
                      accept="text/csv"
                      name="calendarFile"
                      @change="addFile"
                      @click="removeFile('calendarFile')"
                    />
                    <a href="javascript:;" class="file_message">{{
                      calendarFileName
                    }}</a>
                  </label>
                  <a
                    href="javascript:;"
                    class="close"
                    @click="removeFile('calendarFile')"
                  >
                    <Svg name="close"></Svg>
                  </a>
                </div>
                <template v-for="(data,id) in pushedName[0]" :key="id">
                  <p class="pushed_name">{{ data }} <Svg name="check"></Svg></p>
                </template>
              </div>
            </div>
            <a
              href="https://data.gov.tw/dataset/14718"
              target="_blank"
              class="c_main linkuse has_icon mt_0d25rem"
            >
              <Svg name="link"></Svg>
              中華民國政府行政機關辦公日曆表
            </a>
          </div>
          <div class="file_out">
            <div class="file_box">
              <Svg name="add_file"></Svg>
              <div
                class="file_main"
                :class="{ has_file: fileNameB != '請選擇檔案' }"
              >
                <p class="name">
                  勞工保險普通事故保險費及就業保險保險費負擔金額表
                </p>
                <div>
                  <label>
                    <input
                      type="file"
                      accept="text/csv"
                      name="fileB"
                      @change="addFile"
                      @click="removeFile('fileB')"
                    />
                    <a href="javascript:;" class="file_message">{{
                      fileNameB
                    }}</a>
                  </label>
                  <a
                    href="javascript:;"
                    class="close"
                    @click="removeFile('fileB')"
                  >
                    <Svg name="close"></Svg>
                  </a>
                </div>
              </div>
            </div>
            <p class="remind_text">注意 : 僅支援 系統規格之 CSV 檔案</p>
          </div>
          <div class="file_out">
            <div class="file_box">
              <Svg name="add_file"></Svg>
              <div
                class="file_main"
                :class="{ has_file: fileNameC != '請選擇檔案' }"
              >
                <p class="name">全民健康保險保險費負擔金額表</p>
                <div>
                  <label>
                    <input
                      type="file"
                      accept="text/csv"
                      name="fileC"
                      @change="addFile"
                      @click="removeFile('fileC')"
                    />
                    <a href="javascript:;" class="file_message">{{
                      fileNameC
                    }}</a>
                  </label>
                  <a
                    href="javascript:;"
                    class="close"
                    @click="removeFile('fileC')"
                  >
                    <Svg name="close"></Svg>
                  </a>
                </div>
              </div>
            </div>
            <p class="remind_text">注意 : 僅支援 CSV 格式檔案</p>
          </div>
        </div>
      </div>
    </div>

    <div class="btn_box two jcc edit_margin">
      <a href="javascript:;" class="btn yellow img_w16 l_size" @click="saveData">
        <img src="@/assets/img/icon/save.svg" />
        存檔
      </a>
      <a href="javascript:;" class="btn gray l_size">
        <img src="@/assets/img/icon/restore.svg" />
        重設
      </a>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import Svg from "@/components/ShowSvg.vue";
import { useStoreCalendar } from "@/store/calendar";
import { getBase64 } from "@/assets/js/common.js";

export default {
  props: {
    title: String,
  },
  components: { UserInformation, Svg },
  setup() {

    const store = useStoreCalendar()
    const pushedName = ref([[],[],[]])
    let calendarFileName = ref("請選擇檔案");
    let fileNameB = ref("請選擇檔案");
    let fileNameC = ref("請選擇檔案");
    let calendarFile = null;
    let fileB = null;
    let fileC = null;

    onMounted(async () => {
      store.$reset()
    });

    const addFile = (e) => {
      if (e.target.name === "calendarFile") {
        calendarFile = e.target;
        calendarFileName.value = e.target.files[0].name;
      } else if (e.target.name === "fileB") {
        fileB = e.target;
        fileNameB.value = e.target.files[0].name;
      } else if (e.target.name === "fileC") {
        fileC = e.target;
        fileNameC.value = e.target.files[0].name;
      }
    };

    const removeFile = (e) => {
      if (e === "calendarFile") {
        if (calendarFile) calendarFile.value = "";
        calendarFileName.value = "請選擇檔案";
      } else if (e === "fileB") {
        if (fileB) fileB.value = "";
        fileNameB.value = "請選擇檔案";
      } else if (e === "fileC") {
        if (fileC) fileC.value = "";
        fileNameC.value = "請選擇檔案";
      }
    };

    const saveData = async()=>{
      if(calendarFile){
        store.importCalendarParam.fileString = await getBase64(
          calendarFile.files[0]
        );
        await store.actionImportCalendarAsync();
        if(pushedName.value[0].indexOf(calendarFileName.value) === -1){
          pushedName.value[0].push(calendarFileName.value)
        }
      }
    }

    return {
      calendarFileName,
      fileNameB,
      fileNameC,
      pushedName,
      addFile,
      removeFile,
      saveData
    };
  },
};
</script>
