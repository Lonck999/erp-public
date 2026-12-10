<template>
  <div class="content_box">
    <UserInformation />
    <p class="out_title">{{ title }}</p>
    <LightBox :showCloseBtn="!lightBoxError" :lightBoxSwitch="lightBoxSwitch" @closeLightBox="closeLightBox">
      <div class="add_calendar">
        <template v-if="lightBoxError">
          <div class="light_remind_text">
            <div class="remind_img">
              <img src="@/assets/img/clock/error.svg" class="bg" />
              <img src="@/assets/img/clock/error_in.svg" class="mark" />
            </div>
            例假日與休息日重疊國定假日
          </div>
          <p class="light_remind_text f14">
            如例假日或休息日遇國定假日，依法須補假一日，勞資雙方可協商約定補假。
          </p>
          <p class="light_remind_text f14 c_red">
            <span v-for="(data, id) in remark" :key="id" class="d_block">{{
              data
            }}</span>
          </p>
          <div class="btn_box jcc">
            <button class="btn yellow l_size" @click="closeErrorLightBox(true)">
              新增假日
            </button>
            <button class="btn gray l_size" @click="closeErrorLightBox(false)">
              稍後新增
            </button>
          </div>
        </template>
        <template v-else>
          <div class="light_box_title">{{ situation }}特殊日</div>
          <div class="light_form">
            <div class="mix_box">
              <div class="select_box">
                <label class="select_main">
                  <select required v-model="yearValue" @change="dateChange">
                    <option selected disabled>請選擇</option>
                    <template v-for="(data, id) in 2" :key="id">
                      <option :value="pickerDate.getFullYear() + id">
                        {{ pickerDate.getFullYear() + id }}
                      </option>
                    </template>
                  </select>
                  <Svg name="arrow_b"></Svg>
                </label>
                年
              </div>
              <div class="select_box">
                <label class="select_main">
                  <select required v-model="monthValue" @change="dateChange">
                    <option value="" selected disabled>請選擇</option>
                    <template v-for="(data, id) in 12" :key="id">
                      <option :value="data">{{ data }}</option>
                    </template>
                  </select>
                  <Svg name="arrow_b"></Svg>
                </label>
                月
              </div>
              <div class="select_box">
                <label class="select_main">
                  <select required v-model="dateValue" @change="dateChange">
                    <option selected disabled>請選擇</option>
                    <template v-for="(data, id) in allDate" :key="id">
                      <option :value="data">{{ data }}</option>
                    </template>
                  </select>
                  <Svg name="arrow_b"></Svg>
                </label>
                日
              </div>
            </div>

            <div class="text_box">
              <label class="text_main">
                <input type="text" required v-model="dateName" />
                <b class="title">標題</b>
              </label>
            </div>

            <div class="select_box">
              <label class="select_main">
                <select required v-model="calendarType">
                  <option selected disabled>請選擇</option>
                  <template v-for="(data, id) in storeDropdown
                  .resultDropdownCalendarTypeAsync.infos" :key="id">
                    <option :value="data.value">{{ data.text }}</option>
                  </template>
                </select>
                <b class="title">假別</b>
                <Svg name="arrow_b"></Svg>
              </label>
            </div>

            <div class="btn_box jcc">
              <a href="javascript:;" class="btn yellow img_w16 l_size" @click="postDate">
                <img src="@/assets/img/icon/save.svg" />
                存檔
              </a>
              <a href="javascript:;" class="btn gray l_size" @click="resetDate">
                <img src="@/assets/img/icon/restore.svg" />
                重設
              </a>
            </div>
          </div>
        </template>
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
          @click="$router.go(-1)"
        >
          返回上一頁
        </a>
      </div>
    </LightBox>
    <div class="cal_box">
      <VueCal class="vuecal--green-theme mb_1rem vuecal--full-height-delete calendar"
        :disable-views="['years', 'week', 'day']" :time="false" :timeCellHeight="50" :clickToNavigate="true"
        :dblclickToNavigate="false" v-model:active-view="activeView" hide-view-selector locale="zh-hk" small
        start-week-on-sunday :events="store.getCalendarData" events-on-month-view="short"
        @view-change="viewChange($event)">
        <template #cell-content="{ cell, events }">
          <p :data-date="cell.formattedDate" class="date">{{ cell.content }}</p>
          <p class="calendar_event">
            <b :class="events.length > 0 ? events[0].class : null">{{
              events.length > 0 ? events[0].title : null
            }}</b>
          </p>
        </template>
      </VueCal>
      <!-- <div class="box">
        <div class="file_area">
          <div class="file_out">
            <div class="file_box">
              <Svg name="add_file"></Svg>
              <div
                class="file_main"
                :class="{ has_file: fileName != '請選擇檔案' }"
              >
                <p class="name">*匯入行事曆 (.csv)</p>
                <div>
                  <label>
                    <input type="file" accept="text/csv" @change="addFile" />
                    <a href="javascript:;" class="file_message">{{
                      fileName
                    }}</a>
                  </label>
                  <a href="javascript:;" class="close" @click="removeFile">
                    <Svg name="close"></Svg>
                  </a>
                </div>
              </div>
            </div>
          </div>
          <div class="btn_box">
            <a
              href="javascript:;"
              class="btn yellow"
              @click="addButton(fileData)"
              >匯入</a
            >
          </div>
        </div>
      </div>
      <a
        href="https://data.gov.tw/dataset/14718"
        target="_blank"
        class="c_main linkuse has_icon mt_1rem"
      >
        <Svg name="link"></Svg>
        中華民國政府行政機關辦公日曆表
      </a> -->
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import Svg from "@/components/ShowSvg.vue";
import LightBox from "@/components/LightBox.vue";
import VueCal from "vue-cal";
import "vue-cal/dist/vuecal.css";
import { useStoreCalendar } from "@/store/calendar";
import { useStoreDropdowns } from "@/store/dropdowns";

export default {
  props: {
    title: String,
  },
  components: { UserInformation, Svg, VueCal, LightBox },
  setup() {
    const activeView = ref("month");
    const store = useStoreCalendar();
    const storeDropdown = useStoreDropdowns();
    const remindLightBoxSwitch = ref(false)

    let fileData = ref(null);
    let fileName = ref("請選擇檔案");
    let viewYear = false;
    let calendarType = ref("00");

    // ======== LightBox相關 ========
    let lightBoxSwitch = ref(false); // LightBox元件的開關
    let pickerDate = ref(new Date()); // 選的日期
    let yearValue = ref(null); // 處理過的年
    let monthValue = ref(null); // 處理過的月
    let dateValue = ref(null); // 處理過的日
    let allDate = computed(() =>
      // 該月份的總日期
      new Date(yearValue.value, monthValue.value, 0).getDate()
    );
    let situation = ref("新增"); // 標題文字
    let dateName = ref(""); // 新增特殊日的標題
    let isHoliday = ref(true); // 是否為假日
    let lightBoxError = ref(false); // 跳出錯誤訊息與否
    let remark = ref([]);
    const closeLightBox = (e) => {
      lightBoxSwitch.value = e;
      store.getCalendarParam.searchDate = "";
    }; // LightBox元件的關閉事件

    // ======== API與行事曆相關 ========
    const searchDate = async () => {
      document.querySelector("body").classList.add("loading")
      store.getCalendarParam.searchYear = "";
      store.getCalendarParam.searchMonth = "";
      store.getCalendarParam.searchDate = `${yearValue.value}-${monthValue.value}-${dateValue.value}`;
      await store.actionGetSearchCalendarAsync();
      if (store.resultCalendar.infos[0]) {
        isHoliday.value = store.resultCalendar.infos[0].isHoliday;
        dateName.value = store.resultCalendar.infos[0].dateName;
        calendarType.value = store.resultCalendar.infos[0].calendarType;
      } else {
        calendarType.value = "";
        dateName.value = "";
      }
      document.querySelector("body").classList.remove("loading")
    };

    const callGetCalendar = async (params, year) => {
      document.querySelector("body").classList.add("loading")
      store.calendarData = [];
      store.getCalendarParam.searchYear = year;
      store.getCalendarParam.searchDate = "";
      remark.value = [];
      (store.getCalendarParam.searchMonth = ""),
        await store.actionGetCalendarAsync();
        if(!store.resultCalendar.infos){
          document.querySelector("body").classList.remove("loading")
          return remindLightBoxSwitch.value = true
        }
      store.resultCalendar.remark
        .split(",")
        .forEach((e) => remark.value.push(e));
      remark.value.forEach((f, i) => {
        store.resultCalendar.infos.forEach((e) => {
          if (e.calendarDate.split("T")[0] === f) {
            remark.value[i] = `${e.calendarDate.split("T")[0]}${e.dateName}`;
          }
        });
      });

      for (let i = 0; i < 3; i++) {
        store.getCalendarParam.searchMonth = params[i];
        await store.actionGetCalendarAsync();
      }

      if (store.resultCalendar.remark) {
        lightBoxError.value = true;
        lightBoxSwitch.value = true;
      }
      document.querySelector("body").classList.remove("loading")
    };

    const addEvent = () => {
      const calendarDom = document.querySelectorAll(
        ".vuecal__cells .vuecal__cell "
      );

      calendarDom.forEach((item) => {
        item.addEventListener("click", (e) => {
          if (e.target.querySelector(".vuecal__cell-events")) {
            const date = e.target
              .querySelector(".date")
              .getAttribute("data-date")
              .split("-");
            situation.value = "編輯";
            editEvent(date);
          } else {
            const date = e.target
              .querySelector(".date")
              .getAttribute("data-date")
              .split("-");
            situation.value = "新增";
            editEvent(date);
          }
        });
      });
    };

    onMounted(async () => {
      // 初始化設定
      document.querySelector("body").classList.add("loading")
      store.$reset();
      storeDropdown.$reset();
      await storeDropdown.actionGetDropdownCalendarTypeAsync();
      let before = pickerDate.value.getMonth();
      let now = pickerDate.value.getMonth() + 1;
      let after = pickerDate.value.getMonth() + 2;
      if (pickerDate.value.getMonth() === 11) after = 1;
      else if (pickerDate.value.getMonth() === 0) before = 12;
      document.querySelector("body").classList.remove("loading")
      await callGetCalendar(
        [before, now, after],
        pickerDate.value.getFullYear()
      );
      addEvent();
    });

    const editEvent = async (time) => {
      document.querySelector("body").classList.add("loading")
      lightBoxError.value = false;
      lightBoxSwitch.value = true;
      pickerDate.value = new Date(
        parseInt(time[0]),
        parseInt(time[1]) - 1,
        parseInt(time[2])
      );
      yearValue.value = pickerDate.value.getFullYear();
      monthValue.value = pickerDate.value.getMonth() + 1;
      dateValue.value = pickerDate.value.getDate();
      await searchDate();
      document.querySelector("body").classList.remove("loading")
    };

    const dateChange = async () => await searchDate();

    const postDate = async () => {
      store.postCalendarParam.calendarDate = `${yearValue.value}-${monthValue.value}-${dateValue.value}`;
      store.postCalendarParam.dateName = dateName.value;
      store.postCalendarParam.calendarType = calendarType.value;
      document.querySelector("body").classList.add("loading")
      await store.actionPostCalendarAsync();
      lightBoxSwitch.value = false;
      let before = monthValue.value - 1;
      let now = monthValue.value;
      let after = monthValue.value + 1;
      if (monthValue.value === 12) after = 1;
      else if (monthValue.value === 1) before = 12;
      await callGetCalendar([before, now, after], yearValue.value);
      document.querySelector("body").classList.remove("loading")
    };

    const resetDate = async () => {
      // 重設
      yearValue.value = pickerDate.value.getFullYear();
      monthValue.value = pickerDate.value.getMonth() + 1;
      dateValue.value = pickerDate.value.getDate();
      await searchDate();
    };

    const addFile = (e) => {
      // 匯入檔案
      if (e.target.files[0].type === "text/csv") {
        fileData.value = e;
        fileName.value = e.target.files[0].name;
      } else {
        fileData.value = null;
        e.target.value = "";
        fileName.value = "請選擇檔案";
      }
    };

    // const addButton = async (e) => {
    //   if (fileData.value !== null) {
    //     isLoading.value = true;
    //     store.importCalendarParam.fileString = await getBase64(
    //       e.target.files[0]
    //     );
    //     await store.actionImportCalendarAsync();
    //     store.$reset();
    //     await store.actionGetCalendarAsync();
    //     isLoading.value = false;
    //   }
    // };

    const removeFile = () => {
      // 移除檔案
      document.querySelector(".file_box input").value = "";
      fileName.value = "請選擇檔案";
      fileData.value = null;
    };

    const viewChange = async (e) => {
      if (e.view === "year") {
        viewYear = true;
      } else {
        document.querySelector("body").classList.add("loading")
        let before = e.startDate.getMonth();
        let now = e.startDate.getMonth() + 1;
        let after = e.startDate.getMonth() + 2;
        if (e.startDate.getMonth() === 11) after = 1;
        else if (e.startDate.getMonth() === 0) before = 12;
        await callGetCalendar([before, now, after], e.startDate.getFullYear());

        if (viewYear) {
          addEvent();
          viewYear = false;
        }
        document.querySelector("body").classList.remove("loading")
      }
    };

    const closeErrorLightBox = (e) => {
      if (e) {
        let date = remark.value[0].split("-");
        date[2] = `${date[2][0]}${date[2][1]}`;
        situation.value = "編輯";
        editEvent(date);
      } else {
        lightBoxSwitch.value = false;
      }
    };

    return {
      store,
      activeView,
      lightBoxSwitch,
      pickerDate,
      yearValue,
      monthValue,
      dateValue,
      dateName,
      allDate,
      fileName,
      situation,
      fileData,
      storeDropdown,
      calendarType,
      lightBoxError,
      remark,
      remindLightBoxSwitch,
      closeLightBox,
      resetDate,
      addFile,
      removeFile,
      editEvent,
      dateChange,
      postDate,
      viewChange,
      // addButton,
      closeErrorLightBox,
    };
  },
};
</script>

<style lang="scss" scoped>
.vuecal {
  :deep(.vuecal__flex) {
    &::-webkit-scrollbar {
      display: none;
    }
  }

  :deep(.vuecal__title-bar) {
    color: #425474;
    background: #fafafa;
    border-radius: 1rem;
    height: 50px;

    .vuecal__title {
      span {
        font-weight: bolder;
      }
    }
  }

  :deep(.vuecal__cell-content) {
    justify-content: flex-start;
    font-size: 14px;
    padding: 0.25rem 0.5rem;

    .vuecal__cell-date {
      padding: 0 0 0.25rem 0;
      text-align: left;
      font-weight: bolder;
    }
  }

  :deep(.vuecal__heading) {
    height: 3rem;
  }

  :deep(.weekday-label) {
    span {
      font-weight: bolder;
    }
  }

  :deep(.vuecal__cell--today) {
    background: rgba(#18bfbf, 0.05);

    .vuecal__cell-date {
      color: #18bfbf;
    }
  }

  :deep(.vuecal__cell--selected) {
    background: none;

    &:before {
      border: 2px solid #18bfbf;
    }
  }

  :deep(.vuecal--month-view) {
    background: #ccc;

    .vuecal__cell-content {
      justify-content: flex-start;
      height: 100%;
      align-items: flex-end;
    }

    .vuecal__cell-date {
      padding: 4px;
    }

    .vuecal__no-event {
      display: none;
    }
  }

  :deep(.vuecal__event) {
    display: none;
  }
}
</style>
