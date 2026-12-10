<template>
  <div class="content_box">
    <UserInformation />
    <LightBox
      :showCloseBtn="!showErrorMessage"
      :lightBoxSwitch="lightBoxSwitch"
      @closeLightBox="closeLightBox"
    >
      <template v-if="showErrorMessage">
        <div class="light_remind_text normal">
          <img src="@/assets/img/icon/warning.svg" />
          <p>請確認資料是否完整</p>
        </div>
        <div class="btn_box jcc">
          <a
            href="javascript:;"
            class="btn deep l_size long_size"
            @click="closeLightBox"
          >
            關閉
          </a>
        </div>
      </template>
      <template v-else>
        <div class="add_calendar">
          <div class="light_box_title">{{ lightBoxTitle }}</div>
          <div class="light_form">
            <div class="select_box">
              <label class="select_main m_size">
                <select required v-model="dateSelect[targetDate]">
                  <option value="00">上班日</option>
                  <option value="03">國定假日</option>
                  <option value="04">其他假日</option>
                  <option value="05">颱風假</option>
                </select>
                <b class="title">假別</b>
                <Svg name="arrow_b"></Svg>
              </label>
            </div>
            <div
              class="text_box"
              v-if="
                dateSelect[targetDate] === '03' ||
                dateSelect[targetDate] === '04' 
              "
            >
              <label class="text_main">
                <input type="text" required v-model="dateInput[targetDate]" />
                <b class="title">假期名稱</b>
              </label>
            </div>
          </div>
        </div>
        <div class="btn_box mt_1d5rem">
          <a
            href="javascript:;"
            class="btn yellow img_w16 l_size"
            @click="rwdSubmitEvent"
          >
            <img src="@/assets/img/icon/save.svg" />
            存檔
          </a>
        </div>
      </template>
    </LightBox>
    <p class="out_title">{{ title }}</p>
    <!-- <div class="tool_box d_rwd_none">
      <div class="btn_box listUse bg_none">
        <a href="javascript:;" class="btn yellow use_svg" @click="submitEvent">
          <img src="@/assets/img/icon/save.svg" />
          存檔
        </a>
      </div>
    </div> -->
    <div class="tool_box">
      <div class="search_box">
        <div class="select_box">
          <label class="select_main">
            <select
              required
              v-model="store.getCompanyCalendarParam.companyId"
              @change="calendarRender(null)"
              disabled
            >
              <template v-for="(data, id) in companySelectData" :key="id">
                <option :value="data.value">{{ data.text }}</option>
              </template>
            </select>
            <b class="title">公司名稱</b>
            <Svg name="arrow_b"></Svg>
          </label>
        </div>
      </div>
    </div>
    <div class="cal_box" :class="{ has_list: 'title' in calendarList }">
      <VueCal
        class="vuecal--green-theme vuecal--full-height-delete attendance holiday_console"
        :disable-views="['years', 'week', 'day']"
        :time="false"
        :timeCellHeight="50"
        :clickToNavigate="true"
        :dblclickToNavigate="false"
        v-model:active-view="activeView"
        hide-view-selector
        locale="zh-hk"
        small
        start-week-on-sunday
        :events="store.calendar"
        events-on-month-view="short"
        @view-change="viewChange($event)"
      >
        <template #weekday-heading="{ heading }">
          <p class="title">
            {{ heading.label[2] }}
          </p>
        </template>
        <template #cell-content="{ cell, events }">
          <div
            class="calendar_event_box"
            @click.prevent="clickEvent($event, events)"
          >
            <p :data-date="cell.formattedDate" class="date">
              {{ cell.content }}
            </p>
            <p class="calendar_event">
              <b :class="events.length > 0 ? events[0].class : 'd_none'">{{
                events.length > 0 ? events[0].title : null
              }}</b>
            </p>
          </div>
          <div class="cell_label" v-if="activeView === 'month'">
            <div class="select_box">
              <label class="select_main m_size">
                <select v-model="dateSelect[cell.formattedDate]">
                  <option :value="undefined" disabled>請選擇</option>
                  <option value="00">上班日</option>
                  <option value="03">國定假日</option>
                  <option value="04">其他假日</option>
                  <option value="05">颱風假</option>
                </select>
                <Svg name="arrow_b"></Svg>
              </label>
            </div>
            <div
              class="text_box"
              v-if="
                dateSelect[cell.formattedDate] === '03' ||
                dateSelect[cell.formattedDate] === '04'
              "
            >
              <label class="text_main">
                <input
                  type="text"
                  v-model="dateInput[cell.formattedDate]"
                  placeholder="請輸入"
                />
              </label>
            </div>
          </div>
        </template>
      </VueCal>
    </div>
    <ul class="rwd_calendar_list mb_2d5rem" v-if="'title' in calendarList">
      <li class="rwd_calendar_list_date">{{ calendarList.date }}</li>
      <li v-if="calendarList.title">
        <p class="rwd_calendar_list_title">
          {{ calendarList.title }}
        </p>
        <p
          class="rwd_calendar_list_content c_out"
          v-if="!calendarList.isConfirm"
        >
          簽核中
        </p>
      </li>
    </ul>
    <div class="btn_box jcc">
      <a
        href="javascript:;"
        class="btn yellow l_size d_rwd_none"
        @click="submitEvent"
      >
        <Svg name="save"></Svg>
        存檔
      </a>
      <router-link to="/HolidayConsoleView" class="btn gray l_size">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回檢視
      </router-link>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from "vue";
import UserInformation from "@/components/UserInformation.vue";
import VueCal from "vue-cal";
import "vue-cal/dist/vuecal.css";
import Svg from "@/components/ShowSvg.vue";
import LightBox from "@/components/LightBox.vue";
import { useStoreCompanyCalendar } from "@/store/companyCalendar";
import { useRoute, useRouter } from "vue-router";
import { useStoreDropdowns } from "@/store/dropdowns";
import { dateFactory } from "@/assets/js/common.js";

export default {
  props: {
    title: String,
  },
  components: { UserInformation, VueCal, Svg, LightBox },
  setup() {
    const activeView = ref("month");
    const events = ref([]);
    const store = useStoreCompanyCalendar();
    const dateSelect = ref({});
    const dateInput = ref({});
    const storeDropdowns = useStoreDropdowns();
    const companySelectData = ref([]);
    const route = useRoute();
    const router = useRouter();
    const calendarList = ref({});
    let postData = [];
    let targetDate = ref("");
    let lightBoxSwitch = ref(false);
    let showErrorMessage = ref(false);
    let lightBoxTitle = ref("");
    let erpUserInfo = null;

    const closeLightBox = () => {
      lightBoxSwitch.value = false;
    };

    const clickEvent = async (e, events) => {
      if (window.innerWidth < 1024) {
        if (
          !Array.from(
            e.target.parentNode.parentNode.parentNode.classList
          ).includes("vuecal__cell--has-events")
        ) {
          showErrorMessage.value = false;
          targetDate.value = e.target.parentNode
            .querySelector(".date")
            .getAttribute("data-date");
          lightBoxSwitch.value = true;
          const getRwdDateData = store.calendar.filter(
            (e) => e.start === targetDate.value
          );

          dateSelect.value = {};
          dateInput.value = {};

          if (getRwdDateData[0]) {
            lightBoxTitle.value = "編輯排休";
            if (getRwdDateData[0].class === "national_holiday") {
              dateSelect.value[targetDate.value] = "03";
              dateInput.value[targetDate.value] = getRwdDateData[0].title;
            } else if (getRwdDateData[0].class === "another_holiday") {
              dateSelect.value[targetDate.value] = "04";
              dateInput.value[targetDate.value] = getRwdDateData[0].title;
            }
          } else {
            lightBoxTitle.value = "新增排休";
          }
        } else {
          if (events[0] && events[0].title) {
            calendarList.value = {
              date: dateFactory.dateFormatWithZero(new Date(events[0].start)),
              title: events[0].title,
              isConfirm: events[0].isConfirm,
            };
          } else {
            calendarList.value = {};
          }
        }
      }
    };

    const calendarRender = async (e) => {
      document.querySelector("body").classList.add("loading");
      if (e) {
        store.getCompanyCalendarParam.searchYear = e[0];
        store.getCompanyCalendarParam.searchMonth = e[1];
      } else {
        store.getCompanyCalendarParam.searchYear = new Date().getFullYear();
        store.getCompanyCalendarParam.searchMonth = new Date().getMonth();
      }

      store.calendar = [];
      if (store.getCompanyCalendarParam.searchMonth < 1) {
        store.getCompanyCalendarParam.searchYear -= 1;
        store.getCompanyCalendarParam.searchMonth = 12;
      }

      await store.actionGetCompanyCalendarAsync();

      for (let i = 1; i < 3; i++) {
        if (store.getCompanyCalendarParam.searchMonth + 1 > 12) {
          store.getCompanyCalendarParam.searchYear =
            new Date().getFullYear() + 1;
          store.getCompanyCalendarParam.searchMonth = 1;
        } else {
          store.getCompanyCalendarParam.searchMonth += 1;
        }
        await store.actionGetCompanyCalendarAsync();
      }

      dateSelect.value = {};
      dateInput.value = {};

      store.calendar.forEach((item) => {
        if (item.class === "national_holiday") {
          dateSelect.value[item.start] = "03";
        } else if (item.class === "another_holiday") {
          dateSelect.value[item.start] = "04";
        }
        dateInput.value[item.start] = item.title;
      });

      document.querySelector("body").classList.remove("loading");
    };

    onMounted(async () => {
      document.querySelector("body").classList.add("loading");
      erpUserInfo = JSON.parse(localStorage.getItem("erpUserInfo"));
      store.$reset();
      storeDropdowns.$reset();
      await storeDropdowns.actionGetDropdownCompanyAsync();
      companySelectData.value = storeDropdowns.resultDropdownCompany.infos;
      // document
      //   .querySelectorAll(".vuecal__flex > .vuecal__cell ")
      //   .forEach((e) => {
      //     e.addEventListener("click", clickEvent);
      //   });
      store.getCompanyCalendarParam.companyId = parseInt(
        route.params.companyId
      );
      store.postCompanyCalendarParam.companyId = parseInt(
        route.params.companyId
      );
      document.querySelector("body").classList.remove("loading");
      calendarRender();
    });

    const submitEvent = async () => {
      document.querySelector("body").classList.add("loading");
      postData = [];
      for (let i in dateSelect.value) pushData(i);
      for (let i in postData) {
        store.postCompanyCalendarParam.calendarDate = postData[i].calendarDate;
        store.postCompanyCalendarParam.calendarType = postData[i].calendarType;
        store.postCompanyCalendarParam.dayTitle = postData[i].dayTitle;
        await store.actionPostCompanyCalendarAsync();
      }
      // await calendarRender();
      document.querySelector("body").classList.remove("loading");
      router.go(-1);
    };

    const pushData = async (i) => {
      if (dateSelect.value[i] === "03" && dateInput.value[i]) {
        let target = store.calendar.find(
          (e) =>
            e.start === i &&
            e.title === dateInput.value[i] &&
            e.class === "national_holiday"
        );

        if (target === undefined) {
          postData.push({
            calendarType: dateSelect.value[i],
            dayTitle: dateInput.value[i],
            calendarDate: i,
          });
        }
      } else if (
        dateSelect.value[i] === "04" &&
        i in dateInput.value &&
        dateInput.value[i] !== ""
      ) {
        let target = store.calendar.find(
          (e) =>
            e.start === i &&
            e.title === dateInput.value[i] &&
            e.class === "another_holiday"
        );
        if (target === undefined) {
          postData.push({
            calendarType: dateSelect.value[i],
            dayTitle: dateInput.value[i],
            calendarDate: i,
          });
        }
      } else if (dateSelect.value[i] === "00") {
        postData.push({
          calendarType: dateSelect.value[i],
          dayTitle: "",
          calendarDate: i,
        });
      }else if(dateSelect.value[i] === "05"){
        postData.push({
          calendarType: "00",
          dayTitle: "颱風假",
          calendarDate: i,
        });
      } else {
        if (window.innerWidth > 1024) {
          lightBoxSwitch.value = true;
          showErrorMessage.value = true;
        }
      }

      if (!showErrorMessage.value) {
        lightBoxSwitch.value = false;
      }
    };

    const viewChange = (e) => {
      calendarRender([e.startDate.getFullYear(), e.startDate.getMonth()]);
    };

    const rwdSubmitEvent = async () => {
      document.querySelector("body").classList.add("loading");
      postData = [];
      await pushData(targetDate.value);
      store.postCompanyCalendarParam.calendarDate = postData[0].calendarDate;
      store.postCompanyCalendarParam.calendarType = postData[0].calendarType;
      store.postCompanyCalendarParam.dayTitle = postData[0].dayTitle;
      await store.actionPostCompanyCalendarAsync();
      await calendarRender();
      document.querySelector("body").classList.remove("loading");
    };

    return {
      activeView,
      events,
      lightBoxSwitch,
      dateSelect,
      dateInput,
      targetDate,
      store,
      showErrorMessage,
      lightBoxTitle,
      companySelectData,
      calendarList,
      closeLightBox,
      submitEvent,
      viewChange,
      rwdSubmitEvent,
      clickEvent,
    };
  },
};
</script>

<style lang="scss" scoped>
.cal_box {
  margin: 0 0 3.75rem 0;

  @media screen and (max-width: 1023px) {
    margin: 1rem 0 2.5rem 0;
  }

  &.has_list {
    @media screen and (max-width: 1023px) {
      margin: 1rem 0 1.5rem 0 !important;
    }
  }
}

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

.weekday-label {
  width: 100%;
}

.cell_label {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin: auto 0 0 0;

  @media screen and (max-width: 1023px) {
    display: none;
  }

  select,
  input {
    font-size: 0.75rem;
    height: 30px;
  }

  .select_box {
    .select_main {
      pointer-events: all;

      select {
        pointer-events: all;
        padding: 0.25rem calc(1rem + 12px) 0.25rem 0.5rem;
      }
    }
  }

  .text_box {
    .text_main {
      pointer-events: all;

      input {
        padding: 0.25rem 0.5rem;
      }
    }
  }
}
</style>
