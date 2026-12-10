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
                :class="{ has_file: fileNameA != '請選擇檔案' }"
              >
                <p class="name">
                  出勤紀錄匯入
                  (如公司有出勤設備，臉部辨識機、門禁系統等等，既可匯入 CSV
                  格式檔案)
                </p>
                <div>
                  <label>
                    <input
                      type="file"
                      accept="text/csv"
                      name="fileA"
                      @change="addFile"
                      @click="removeFile('fileA')"
                    />
                    <a href="javascript:;" class="file_message">{{
                      fileNameA
                    }}</a>
                  </label>
                  <a
                    href="javascript:;"
                    class="close"
                    @click="removeFile('fileA')"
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
                :class="{ has_file: fileNameB != '請選擇檔案' }"
              >
                <p class="name">勞健保扣繳差異比對作業 (勞健保補收補退)</p>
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
            <p class="remind_text">注意 : 僅支援 CSV 格式檔案</p>
          </div>
          <div class="file_out">
            <div class="file_box">
              <Svg name="add_file"></Svg>
              <div
                class="file_main"
                :class="{ has_file: fileNameC != '請選擇檔案' }"
              >
                <p class="name">費用申請</p>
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
            <p class="remind_text">
              注意 : 檔案大小限制 10 MB ，檔案數量限制 1 。
            </p>
          </div>
          <div class="file_out">
            <div class="file_box">
              <Svg name="add_file"></Svg>
              <div
                class="file_main"
                :class="{ has_file: fileNameD != '請選擇檔案' }"
              >
                <p class="name">公告管理</p>
                <div>
                  <label>
                    <input
                      type="file"
                      accept="text/csv"
                      name="fileD"
                      @change="addFile"
                      @click="removeFile('fileD')"
                    />
                    <a href="javascript:;" class="file_message">{{
                      fileNameD
                    }}</a>
                  </label>
                  <a
                    href="javascript:;"
                    class="close"
                    @click="removeFile('fileD')"
                  >
                    <Svg name="close"></Svg>
                  </a>
                </div>
              </div>
            </div>
            <p class="remind_text">
              注意 : 檔案大小限制 10 MB ，檔案數量限制 1 。
            </p>
          </div>
        </div>
      </div>
    </div>
    <!-- <p class="out_title">排休資訊顏色設定</p>
    <div class="content_main">
      <div class="label_form break">
        <div class="field_box full align_160">
          <div class="field_main">
            <div class="title">系統假別-例假日</div>
            <div class="content">
              <div class="color_picker">
                <input type="color" />
              </div>
            </div>
          </div>
          <div class="field_main">
            <div class="title">系統假別-休息日</div>
            <div class="content">
              <div class="color_picker">
                <input type="color" />
              </div>
            </div>
          </div>
          <div class="field_main">
            <div class="title">系統假別-國定假日</div>
            <div class="content">
              <div class="color_picker">
                <input type="color" />
              </div>
            </div>
          </div>
          <div class="field_main">
            <div class="title">假別</div>
            <div class="content">
              <div class="color_picker">
                <input type="color" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div> -->
    <p class="out_title">請假通知設定</p>
    <div class="content_main">
      <div class="label_form">
        <div class="row_type">
          <div class="row_title">職務代理人</div>
          <div class="row_content">
            <div class="radio_box full">
              <div class="radio_main break">
                <label>
                  <input type="radio" name="r_00" required checked />
                  <b></b>
                  必填，請假時須指定一位職務代理人
                </label>
                <label>
                  <input type="radio" name="r_00" required />
                  <b></b>
                  請假不指定職代
                </label>
              </div>
            </div>
          </div>
        </div>
        <div class="row_type">
          <div class="row_title">請假提醒對象</div>
          <div class="row_content">
            <div class="radio_box full">
              <div class="radio_main break checkType">
                <label>
                  <input type="checkbox" name="c_00" required checked />
                  <b></b>
                  職務代理人
                </label>
                <label>
                  <input type="checkbox" name="c_01" required checked />
                  <b></b>
                  部門成員
                </label>
                <label>
                  <input type="checkbox" name="c_02" required />
                  <b></b>
                  部門主管
                </label>
                <label>
                  <input type="checkbox" name="c_03" required />
                  <b></b>
                  全公司
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <p class="out_title">薪資設定</p>
    <div class="content_main">
      <div class="label_form">
        <div class="row_type">
          <div class="row_title">金額進位方式</div>
          <div class="row_content break">
            <div class="mix full">
              計算薪資時，計算結果的小數點，系統將此值設定
              <div class="select_box rwd_full">
                <label class="select_main">
                  <select required>
                    <option value="0">四捨五入</option>
                    <option value="1">無條件進位</option>
                    <option value="2">無條件捨去</option>
                  </select>
                  <Svg name="arrow_b"></Svg>
                </label>
              </div>
              到整數
            </div>
          </div>
        </div>
      </div>
    </div>
    <p class="out_title" id="year">年度設定</p>
    <div class="content_main">
      <div class="label_form">
        <div class="row_type">
          <div class="row_title">歷年制區間</div>
          <div class="row_content">
            <div class="mix_box sbs keep full rwd_gap">
              <div class="box break">
                每年
                <div class="text_box date m_size w_rwd_100">
                  <label class="text_main">
                    <Datepicker
                      class="date_picker_fit"
                      :class="{ haveVal: startDate }"
                      week-start="0"
                      locale="zh-TW"
                      hideOffsetDates
                      autoApply
                      showNowButton
                      nowButtonLabel="TODAY"
                      preventMinMaxNavigation
                      :clearable="true"
                      :enableTimePicker="false"
                      :format="format"
                      v-model="startDate"
                      @update:model-value="checkTime"
                    >
                      <template #input-icon>
                        <Svg name="date2"></Svg>
                      </template>
                    </Datepicker>
                    <b class="title" :class="{ focus: startDate }">開始時間</b>
                  </label>
                </div>
                <p class="d_767_none w_auto">~</p>
              </div>
              <div class="box break">
                <div class="text_box date m_size">
                  <label class="text_main">
                    <Datepicker
                      class="date_picker_fit"
                      :class="{ haveVal: endDate }"
                      week-start="0"
                      locale="zh-TW"
                      hideOffsetDates
                      autoApply
                      showNowButton
                      nowButtonLabel="TODAY"
                      preventMinMaxNavigation
                      :minDate="startDate"
                      :clearable="true"
                      :enableTimePicker="false"
                      :format="format"
                      v-model="endDate"
                      @update:model-value="checkTime"
                    >
                      <template #input-icon>
                        <Svg name="date2"></Svg>
                      </template>
                    </Datepicker>
                    <b class="title" :class="{ focus: endDate }">結束時間</b>
                  </label>
                </div>
                為公司之一年度
              </div>
            </div>
          </div>
        </div>
        <div class="row_type">
          <div class="row_title">假期進位方式</div>
          <div class="row_content break">
            <div class="mix full">
              依比例計算特休時，計算結果的小數點，系統將此值設定
              <div class="select_box rwd_full">
                <label class="select_main">
                  <select required>
                    <option value="0">四捨五入</option>
                    <option value="1">無條件進位</option>
                    <option value="2">無條件捨去</option>
                  </select>
                  <Svg name="arrow_b"></Svg>
                </label>
              </div>
              到整數，單位為分鐘
            </div>
          </div>
        </div>
      </div>
    </div>
    <p class="out_title">密碼政策(職員變更密碼適用)</p>
    <div class="content_main">
      <div class="label_form">
        <div class="row_type">
          <div class="row_title">規則一</div>
          <div class="row_content">
            密碼不得與帳號及前次密碼相同，且登入密碼與認證密碼不得相同
          </div>
        </div>
        <div class="row_type">
          <div class="row_title">規則二</div>
          <div class="row_content">密碼最短長度 8 字元</div>
        </div>
        <div class="row_type">
          <div class="row_title">規則三</div>
          <div class="row_content">
            密碼連續輸入錯誤 5 次，帳號將鎖定 1 分鐘後才可重新登入
          </div>
        </div>
        <div class="row_type">
          <div class="row_title">規則四</div>
          <div class="row_content break">
            <div class="mix full">
              認證密碼 自動登出時間
              <div class="select_box">
                <label class="select_main">
                  <select required>
                    <option value="5">5</option>
                    <option value="10">10</option>
                    <option value="20">20</option>
                    <option value="30">30</option>
                  </select>
                  <Svg name="arrow_b"></Svg>
                </label>
              </div>
              分鐘
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="btn_box two jcc edit_margin">
      <a href="javascript:;" class="btn yellow img_w16 l_size">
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
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/src/VueDatePicker/style/main.scss";

export default {
  props: {
    title: String,
  },
  components: { UserInformation, Svg, Datepicker },
  setup() {
    onMounted(async () => {});
    const startDate = ref();
    const endDate = ref();

    const format = (date) => {
      const day = date.getDate();
      const month = date.getMonth() + 1;
      const year = date.getFullYear();

      return `${year}/${month}/${day}`;
    };

    let fileNameA = ref("請選擇檔案");
    let fileNameB = ref("請選擇檔案");
    let fileNameC = ref("請選擇檔案");
    let fileNameD = ref("請選擇檔案");
    let fileA = null;
    let fileB = null;
    let fileC = null;
    let fileD = null;

    const addFile = (e) => {
      if (e.target.name === "fileA") {
        fileA = e.target;
        fileNameA.value = e.target.files[0].name;
      } else if (e.target.name === "fileB") {
        fileB = e.target;
        fileNameB.value = e.target.files[0].name;
      } else if (e.target.name === "fileC") {
        fileC = e.target;
        fileNameC.value = e.target.files[0].name;
      } else if (e.target.name === "fileD") {
        fileD = e.target;
        fileNameD.value = e.target.files[0].name;
      }
    };

    const removeFile = (e) => {
      if (e === "fileA") {
        if (fileA) fileA.value = "";
        fileNameA.value = "請選擇檔案";
      } else if (e === "fileB") {
        if (fileB) fileB.value = "";
        fileNameB.value = "請選擇檔案";
      } else if (e === "fileC") {
        if (fileC) fileC.value = "";
        fileNameC.value = "請選擇檔案";
      } else if (e === "fileD") {
        fileNameD.value = "請選擇檔案";
      }
    };

    const checkTime = ()=>{
      if(startDate.value && endDate.value){
        if(startDate.value > endDate.value){
          endDate.value = null
        }
      }
    }

    return {
      startDate,
      endDate,
      fileNameA,
      fileNameB,
      fileNameC,
      fileNameD,
      format,
      addFile,
      removeFile,
      checkTime
    };
  },
};
</script>
